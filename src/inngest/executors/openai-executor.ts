import type { NodeExecutor } from "@/inngest/types";
import { NonRetriableError } from "inngest";
import Handlebars from "handlebars";
import { createOpenAI } from "@ai-sdk/openai";
import { generateText } from "ai";
import { resolveAICredential } from "./resolve-ai-credential";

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
  credentialId,
  userId,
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

  const generatedText = await step.run(`openai-ai-${nodeId}`, async () => {
    const apiKey = await resolveAICredential(
      credentialId,
      userId,
      "OPENAI",
      nodeId,
    );
    const provider = createOpenAI({ apiKey });
    const system = data.systemPrompt
      ? Handlebars.compile(data.systemPrompt)(context)
      : "You are a helpful assistant.";
    const prompt = Handlebars.compile(data.userPrompt!)(context);
    const result = await generateText({
      model: provider("gpt-5.4-nano"),
      system,
      prompt,
    });
    return result.text;
  });

  return { ...context, [data.variableName]: { aiResponse: generatedText } };
};
