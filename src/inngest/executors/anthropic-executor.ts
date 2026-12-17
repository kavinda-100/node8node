import type { NodeExecutor } from "@/inngest/types";
import { NonRetriableError } from "inngest";
import Handlebars from "handlebars";
import { createAnthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";

type AIData = {
  variableName?: string;
  systemPrompt?: string;
  userPrompt?: string;
};

Handlebars.registerHelper("json", (value) => {
  return new Handlebars.SafeString(JSON.stringify(value, null, 2));
});

export const anthropicNodeExecutor: NodeExecutor<AIData> = async ({
  nodeId,
  context,
  step,
  data,
}) => {
  if (!data.variableName) {
    throw new NonRetriableError(
      `Missing variableName in Anthropic node data for node ${nodeId}`,
    );
  }
  if (!data.userPrompt) {
    throw new NonRetriableError(
      `Missing userPrompt in Anthropic node data for node ${nodeId}`,
    );
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new NonRetriableError(
      `Missing ANTHROPIC_API_KEY for Anthropic node ${nodeId}`,
    );
  }

  const anthropicProvider = createAnthropic({ apiKey });
  const system = data.systemPrompt
    ? Handlebars.compile(data.systemPrompt)(context)
    : "You are a helpful assistant.";
  const prompt = Handlebars.compile(data.userPrompt)(context);

  const { steps } = await step.ai.wrap(`anthropic-ai-${nodeId}`, generateText, {
    model: anthropicProvider("claude-haiku-5-5"),
    system,
    prompt,
  });
  const generatedText = steps
    .flatMap((result) => result.content)
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");

  return { ...context, [data.variableName]: { aiResponse: generatedText } };
};
