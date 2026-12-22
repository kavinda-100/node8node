import { NodeType } from "@/generated/prisma/enums";

export const nodeMetadata: Record<
  NodeType,
  { label: string; description: string }
> = {
  [NodeType.INITIAL]: {
    label: "Initial node",
    description: "Starting point for a workflow",
  },
  [NodeType.MANUAL_TRIGGER]: {
    label: "Trigger manually",
    description:
      "Runs the flow on clicking a button. Good for getting started quickly",
  },
  [NodeType.GOOGLE_FORM_TRIGGER]: {
    label: "Google Form",
    description: "Runs the flow when a Google Form is submitted",
  },
  [NodeType.STRIPE_TRIGGER]: {
    label: "Stripe Event",
    description: "Runs the flow when a Stripe Event is captured",
  },
  [NodeType.HTTP_REQUEST]: {
    label: "HTTP Request",
    description: "Makes an HTTP request",
  },
  [NodeType.GEMINI]: {
    label: "Gemini",
    description: "Uses Google Gemini to generate text",
  },
  [NodeType.OPENAI]: {
    label: "OpenAI",
    description: "Uses OpenAI to generate text",
  },
  [NodeType.ANTHROPIC]: {
    label: "Anthropic",
    description: "Uses Anthropic to generate text",
  },
  [NodeType.DISCORD]: {
    label: "Discord",
    description: "Send a message to Discord",
  },
  [NodeType.SLACK]: { label: "Slack", description: "Send a message to Slack" },
  [NodeType.TELEGRAM]: {
    label: "Telegram",
    description: "Send a message to Telegram",
  },
};
