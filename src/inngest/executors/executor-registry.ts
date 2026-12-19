import { NodeType } from "@/generated/prisma/enums";
import { NodeExecutor } from "@/inngest/types";
import { manualTriggerExecutor } from "@/inngest/executors/manual-trigger-executor";
import { httpRequestExecutor } from "@/inngest/executors/http-request-executor";
import { googleFormTriggerExecutor } from "@/inngest/executors/google-form-trigger-executor";
import { stripeTriggerExecutor } from "@/inngest/executors/stripe-trigger-executor";
import { geminiAINodeExecutor } from "@/inngest/executors/gemini-ai-executor";
import { openAINodeExecutor } from "@/inngest/executors/openai-executor";
import { anthropicNodeExecutor } from "@/inngest/executors/anthropic-executor";
import { discordNodeExecutor } from "@/inngest/executors/discord-executor";
import { slackNodeExecutor } from "@/inngest/executors/slack-executor";

import { telegramNodeExecutor } from "@/inngest/executors/telegram-executor";

export const executeRegistry: Record<NodeType, NodeExecutor> = {
  [NodeType.INITIAL]: manualTriggerExecutor,
  [NodeType.MANUAL_TRIGGER]: manualTriggerExecutor,
  [NodeType.GOOGLE_FORM_TRIGGER]: googleFormTriggerExecutor,
  [NodeType.STRIPE_TRIGGER]: stripeTriggerExecutor,
  [NodeType.HTTP_REQUEST]: httpRequestExecutor,
  [NodeType.GEMINI]: geminiAINodeExecutor,
  [NodeType.OPENAI]: openAINodeExecutor,
  [NodeType.ANTHROPIC]: anthropicNodeExecutor,
  [NodeType.SLACK]: slackNodeExecutor,
  [NodeType.DISCORD]: discordNodeExecutor,
  [NodeType.TELEGRAM]: telegramNodeExecutor,
};

export const getExecutor = (nodeType: NodeType): NodeExecutor => {
  const executor = executeRegistry[nodeType];
  if (!executor) {
    throw new Error(`No executor found for node type: ${nodeType}`);
  }
  return executor;
};
