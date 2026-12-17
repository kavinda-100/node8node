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
      `Missing variableName in HTTP request node data for node ${nodeId}`,
    );
  }

  if (!data.userPrompt) {
    throw new NonRetriableError(
      `Missing userPrompt in HTTP request node data for node ${nodeId}`,
    );
  }

  const newSystemPrompt = data.systemPrompt
    ? Handlebars.compile(data.systemPrompt)(context)
    : "You are a helpful assistant.";

  const newUserPrompt = Handlebars.compile(data.userPrompt)(context);

  // later fetch from the db.
  const credentialValue = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  const google = createGoogleGenerativeAI({
    apiKey: credentialValue,
  });

  const { steps } = await step.ai.wrap(`gemini-ai-${nodeId}`, generateText, {
    model: google("gemini-3.5-flash-lite"),
    system: newSystemPrompt,
    prompt: newUserPrompt,
  });

  const generatedText =
    steps[0].content[0].type === "text" ? steps[0].content[0].text : "";

  return {
    ...context,
    [data.variableName]: {
      aiResponse: generatedText,
    },
  };
};
