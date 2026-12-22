import React from "react";
import { NodeType } from "@/generated/prisma/enums";
import { GlobeIcon, MousePointerIcon } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import Image from "next/image";
import { Separator } from "@/components/ui/separator";
import { useOpenNodeSelectorStore } from "@/store/workflows/use-open-node-selector-state";
import { useReactFlow } from "@xyflow/react";
import { toast } from "@/components/ui/toast";
import { createId } from "@paralleldrive/cuid2";
import { nodeMetadata } from "@/components/nodes/node-metadata";
import { cn } from "@/lib/utils";

export type NodeTypeOption = {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }> | string;
};

const triggerNodes: NodeTypeOption[] = [
  {
    type: NodeType.MANUAL_TRIGGER,
    ...nodeMetadata[NodeType.MANUAL_TRIGGER],
    icon: MousePointerIcon,
  },
  {
    type: NodeType.GOOGLE_FORM_TRIGGER,
    ...nodeMetadata[NodeType.GOOGLE_FORM_TRIGGER],
    icon: "/googleform.svg",
  },
  {
    type: NodeType.STRIPE_TRIGGER,
    ...nodeMetadata[NodeType.STRIPE_TRIGGER],
    icon: "/stripe.svg",
  },
];

const executionNodes: NodeTypeOption[] = [
  {
    type: NodeType.HTTP_REQUEST,
    ...nodeMetadata[NodeType.HTTP_REQUEST],
    icon: GlobeIcon,
  },
  {
    type: NodeType.GEMINI,
    ...nodeMetadata[NodeType.GEMINI],
    icon: "/gemini.svg",
  },
  {
    type: NodeType.OPENAI,
    ...nodeMetadata[NodeType.OPENAI],
    icon: "/openai.svg",
  },
  {
    type: NodeType.ANTHROPIC,
    ...nodeMetadata[NodeType.ANTHROPIC],
    icon: "/anthropic.svg",
  },
  {
    type: NodeType.DISCORD,
    ...nodeMetadata[NodeType.DISCORD],
    icon: "/discord.svg",
  },
  {
    type: NodeType.SLACK,
    ...nodeMetadata[NodeType.SLACK],
    icon: "/slack.svg",
  },
  {
    type: NodeType.TELEGRAM,
    ...nodeMetadata[NodeType.TELEGRAM],
    icon: "/telegram.svg",
  },
];

interface NodeSelectorProps {
  children: React.ReactNode;
}

const NodeSelector: React.FC<NodeSelectorProps> = ({ children }) => {
  const { open, setOpen } = useOpenNodeSelectorStore();
  const { setNodes, getNodes, screenToFlowPosition } = useReactFlow();

  const handleNodeSelect = React.useCallback(
    (selection: NodeTypeOption) => {
      // Check if trying to add a manual trigger when one already exists
      if (selection.type === NodeType.MANUAL_TRIGGER) {
        const nodes = getNodes();
        const hasManualTrigger = nodes.some(
          (node) => node.type === NodeType.MANUAL_TRIGGER,
        );

        if (hasManualTrigger) {
          toast.add({
            title: "Error",
            description: "Only one manual trigger is allowed per workflow",
          });
          return;
        }
      }

      setNodes((nodes) => {
        const hasInitialTrigger = nodes.some(
          (node) => node.type === NodeType.INITIAL,
        );

        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        const flowPosition = screenToFlowPosition({ x: centerX, y: centerY });
        const existingNodes = nodes.filter(
          (node) => node.type !== NodeType.INITIAL,
        );

        while (
          existingNodes.some(
            (node) =>
              Math.abs(node.position.x - flowPosition.x) < 50 &&
              Math.abs(node.position.y - flowPosition.y) < 50,
          )
        ) {
          flowPosition.x += 150;
        }

        const newNode = {
          id: createId(),
          data: {},
          position: flowPosition,
          type: selection.type,
        };

        if (hasInitialTrigger) {
          return [newNode];
        }

        return [...nodes, newNode];
      });

      toast.add({
        title: "Node Added",
        description: `Added ${selection.label} to the workflow`,
      });

      setOpen(false);
    },
    [setNodes, getNodes, setOpen, screenToFlowPosition],
  );

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger>{children}</SheetTrigger>
      <SheetContent
        side={"right"}
        className="w-full sm:max-w-md overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle>Select a Node</SheetTitle>
          <SheetDescription>
            Choose a node to add to your workflow
          </SheetDescription>
        </SheetHeader>
        <div>
          {triggerNodes.map((nodeType) => {
            const Icon = nodeType.icon;

            return (
              <div
                key={nodeType.type}
                className="w-full justify-start h-auto py-5 px-4 rounded-none cursor-pointer border-l-2 border-transparent hover:border-l-primary"
                onClick={() => handleNodeSelect(nodeType)}
              >
                <div className="flex items-center gap-6 w-full overflow-hidden">
                  {typeof Icon === "string" ? (
                    <Image
                      src={Icon}
                      alt={nodeType.label}
                      width={20}
                      height={20}
                      className="size-5 object-contain rounded-sm"
                    />
                  ) : (
                    <Icon className="size-5" />
                  )}
                  <div className="flex flex-col items-start text-left">
                    <span className="font-medium text-sm">
                      {nodeType.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {nodeType.description}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <Separator />
        <div>
          {executionNodes.map((nodeType) => {
            const Icon = nodeType.icon;

            return (
              <div
                key={nodeType.type}
                className="w-full justify-start h-auto py-5 px-4 rounded-none cursor-pointer border-l-2 border-transparent hover:border-l-primary"
                onClick={() => handleNodeSelect(nodeType)}
              >
                <div className="flex items-center gap-6 w-full overflow-hidden">
                  {typeof Icon === "string" ? (
                    <Image
                      src={Icon}
                      alt={nodeType.label}
                      width={20}
                      height={20}
                      className={cn(
                        "size-5 object-contain rounded-sm",
                        nodeType.type === NodeType.OPENAI && "dark:invert",
                      )}
                    />
                  ) : (
                    <Icon className="size-5" />
                  )}
                  <div className="flex flex-col items-start text-left">
                    <span className="font-medium text-sm">
                      {nodeType.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {nodeType.description}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
};
export default NodeSelector;
