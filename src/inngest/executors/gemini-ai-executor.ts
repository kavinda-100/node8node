import type { NodeExecutor } from "@/inngest/types";
import { NonRetriableError } from "inngest";
import Handlebars from "handlebars";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";
import { resolveAICredential } from "./resolve-ai-credential";

type GeminiAIData = {
  variableName?: string;
  systemPrompt?: string;
  userPrompt?: string;
};

Handlebars.registerHelper("json", (ctx) => {
  const stringify = JSON.stringify(ctx, null, 2);
  return new Handlebars.SafeString(stringify);
});

export const geminiAINodeExecutor: NodeExecutor<GeminiAIData> = async ({
  nodeId,
  credentialId,
  userId,
  context,
  step,
  data,
}) => {
  if (!data.variableName) {
    throw new NonRetriableError(
      `Missing variableName in Gemini AI node data for node ${nodeId}`,
    );
  }

  if (!data.userPrompt) {
    throw new NonRetriableError(
      `Missing userPrompt in Gemini AI node data for node ${nodeId}`,
    );
  }

  const generatedText = await step.run(`gemini-ai-${nodeId}`, async () => {
    const apiKey = await resolveAICredential(
      credentialId,
      userId,
      "GEMINI",
      nodeId,
    );
    const provider = createGoogleGenerativeAI({ apiKey });
    const system = data.systemPrompt
      ? Handlebars.compile(data.systemPrompt)(context)
      : "You are a helpful assistant.";
    const prompt = Handlebars.compile(data.userPrompt!)(context);
    const result = await generateText({
      model: provider("gemini-3.5-flash-lite"),
      system,
      prompt,
    });
    return result.text;
  });

  return {
    ...context,
    [data.variableName]: {
      aiResponse: generatedText,
    },
  };
};
