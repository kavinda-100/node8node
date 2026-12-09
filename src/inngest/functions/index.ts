import { inngest } from "@/inngest/client";
import { google } from "@ai-sdk/google";
import { generateText } from "ai";

export const processTask = inngest.createFunction(
  { id: "process-task", triggers: { event: "app/task.created" } },
  async ({ event, step }) => {
    const { steps } = await step.ai.wrap("gemini-generate-text", generateText, {
      model: google("gemini-3.5-flash-lite"),
      instructions: "you are a helpful assistant",
      prompt: "Write a vegetarian lasagna recipe for 4 people.",
      experimental_telemetry: {
        isEnabled: true,
        functionId: "gemini-generate-text",
        recordInputs: true,
        recordOutputs: true,
      },
    });

    return steps;
  },
);
