import type { NodeExecutor } from "@/inngest/types";
import { NonRetriableError } from "inngest";
import Handlebars from "handlebars";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";

type AIData = {
  variableName?: string;
  systemPrompt?: string;
  userPrompt?: string;
};

Handlebars.registerHelper("json", (value) => {
  return new Handlebars.SafeString(JSON.stringify(value, null, 2));
});

export const openAINodeExecutor: NodeExecutor<AIData> = async ({
  nodeId,
  context,
  step,
  data,
}) => {
  if (!data.variableName) {
    throw new NonRetriableError(
      `Missing variableName in OpenAI node data for node ${nodeId}`,
    );
  }
  if (!data.userPrompt) {
    throw new NonRetriableError(
      `Missing userPrompt in OpenAI node data for node ${nodeId}`,
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new NonRetriableError(
      `Missing OPENAI_API_KEY for OpenAI node ${nodeId}`,
    );
  }

  const openAIProvider = createOpenAI({ apiKey });

  const system = data.systemPrompt
    ? Handlebars.compile(data.systemPrompt)(context)
    : "You are a helpful assistant.";
  const prompt = Handlebars.compile(data.userPrompt)(context);

  const { steps } = await step.ai.wrap(`openai-ai-${nodeId}`, generateText, {
    model: openAIProvider("gpt-5.4-nano"),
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
