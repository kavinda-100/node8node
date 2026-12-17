import { NodeType } from "@/generated/prisma/enums";
import { NodeExecutor } from "@/inngest/types";
import { manualTriggerExecutor } from "@/inngest/executors/manual-trigger-executor";
import { httpRequestExecutor } from "@/inngest/executors/http-request-executor";
import { googleFormTriggerExecutor } from "@/inngest/executors/google-form-trigger-executor";
import { stripeTriggerExecutor } from "@/inngest/executors/stripe-trigger-executor";
import { geminiAINodeExecutor } from "@/inngest/executors/gemini-ai-executor";

export const executeRegistry: Record<NodeType, NodeExecutor> = {
  [NodeType.INITIAL]: manualTriggerExecutor,
  [NodeType.MANUAL_TRIGGER]: manualTriggerExecutor,
  [NodeType.GOOGLE_FORM_TRIGGER]: googleFormTriggerExecutor,
  [NodeType.STRIPE_TRIGGER]: stripeTriggerExecutor,
  [NodeType.HTTP_REQUEST]: httpRequestExecutor,
  [NodeType.GEMINI]: geminiAINodeExecutor,
  [NodeType.OPENAI]: manualTriggerExecutor,
  [NodeType.ANTHROPIC]: manualTriggerExecutor,
  [NodeType.SLACK]: manualTriggerExecutor,
  [NodeType.DISCORD]: manualTriggerExecutor,
};

export const getExecutor = (nodeType: NodeType): NodeExecutor => {
  const executor = executeRegistry[nodeType];
  if (!executor) {
    throw new Error(`No executor found for node type: ${nodeType}`);
  }
  return executor;
};
