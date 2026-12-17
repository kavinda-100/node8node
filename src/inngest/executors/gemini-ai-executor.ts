import type { NodeExecutor } from "@/inngest/types";
import { NonRetriableError } from "inngest";
import Handlebars from "handlebars";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateText } from "ai";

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

  // later fetch from the db.
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  if (!apiKey) {
    throw new NonRetriableError(
      `Missing GOOGLE_GENERATIVE_AI_API_KEY for Gemini AI node ${nodeId}`,
    );
  }

  const googleProvider = createGoogleGenerativeAI({
    apiKey,
  });

  const system = data.systemPrompt
    ? Handlebars.compile(data.systemPrompt)(context)
    : "You are a helpful assistant.";
  const prompt = Handlebars.compile(data.userPrompt)(context);

  const { steps } = await step.ai.wrap(`gemini-ai-${nodeId}`, generateText, {
    model: googleProvider("gemini-3.5-flash-lite"),
    system,
    prompt,
  });

  const generatedText = steps
    .flatMap((result) => result.content)
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("");

  return {
    ...context,
    [data.variableName]: {
      aiResponse: generatedText,
    },
  };
};
