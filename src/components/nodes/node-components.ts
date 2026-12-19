import { NodeType } from "@/generated/prisma/enums";
import { NodeTypes } from "@xyflow/react";
import { InitialNode } from "@/components/nodes/initial-node";
import { HttpRequestNode } from "@/components/nodes/executions/http-request/node";
import { ManualTriggerNode } from "@/components/nodes/triggers/manual/node";
import { GoogleFormTriggerNode } from "@/components/nodes/triggers/google-form/node";
import { StripeTriggerNode } from "@/components/nodes/triggers/stripe/node";
import { GeminiAINode } from "@/components/nodes/executions/gemini/node";
import { OpenAINode } from "@/components/nodes/executions/openai/node";
import { AnthropicAINode } from "@/components/nodes/executions/anthropic/node";
import { DiscordNode } from "@/components/nodes/executions/discod/node";
import { SlackNode } from "@/components/nodes/executions/slack/node";

import { TelegramNode } from "@/components/nodes/executions/telegram/node";

export const nodeComponents = {
  [NodeType.INITIAL]: InitialNode,
  [NodeType.MANUAL_TRIGGER]: ManualTriggerNode,
  [NodeType.HTTP_REQUEST]: HttpRequestNode,
  [NodeType.GOOGLE_FORM_TRIGGER]: GoogleFormTriggerNode,
  [NodeType.STRIPE_TRIGGER]: StripeTriggerNode,
  [NodeType.GEMINI]: GeminiAINode,
  [NodeType.OPENAI]: OpenAINode,
  [NodeType.ANTHROPIC]: AnthropicAINode,
  [NodeType.DISCORD]: DiscordNode,
  [NodeType.SLACK]: SlackNode,
  [NodeType.TELEGRAM]: TelegramNode,
} as const satisfies NodeTypes;

export type RegisteredNodeType = keyof typeof nodeComponents;
