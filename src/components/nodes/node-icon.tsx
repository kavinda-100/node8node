import Image from "next/image";
import { GlobeIcon, MousePointerIcon, WorkflowIcon } from "lucide-react";
import { NodeType } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

const nodeIcons: Record<NodeType, string> = {
  [NodeType.INITIAL]: "workflow",
  [NodeType.MANUAL_TRIGGER]: "manual",
  [NodeType.GOOGLE_FORM_TRIGGER]: "/googleform.svg",
  [NodeType.STRIPE_TRIGGER]: "/stripe.svg",
  [NodeType.HTTP_REQUEST]: "http",
  [NodeType.GEMINI]: "/gemini.svg",
  [NodeType.OPENAI]: "/openai.svg",
  [NodeType.ANTHROPIC]: "/anthropic.svg",
  [NodeType.DISCORD]: "/discord.svg",
  [NodeType.SLACK]: "/slack.svg",
  [NodeType.TELEGRAM]: "/telegram.svg",
};

export function getNodeIcon(type?: NodeType | null): string {
  return (type && nodeIcons[type]) || "workflow";
}

export function NodeIcon({ type }: { type?: NodeType | null }) {
  const icon = getNodeIcon(type);
  if (icon === "manual")
    return <MousePointerIcon className="size-6" aria-hidden="true" />;
  if (icon === "http")
    return <GlobeIcon className="size-6" aria-hidden="true" />;
  if (icon === "workflow")
    return <WorkflowIcon className="size-6" aria-hidden="true" />;
  return (
    <Image
      src={icon}
      alt=""
      width={24}
      height={24}
      className={cn(
        "size-6 object-contain",
        type === NodeType.OPENAI && "dark:invert",
      )}
    />
  );
}
