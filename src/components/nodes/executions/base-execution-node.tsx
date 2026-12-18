"use client";

import React from "react";
import { type NodeProps, Position, useReactFlow } from "@xyflow/react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { BaseNode, BaseNodeContent } from "@/components/react-flow/base-node";
import { BaseHandle } from "@/components/react-flow/base-handle";
import { NodeStatusIndicator } from "@/components/react-flow/node-status-indicator";
import WorkflowNodeToolbarWrapper from "@/components/nodes/workflow-node-toolbar-wrapper";
import { useWorkflowRealtime } from "@/components/workflows/workflow-realtime-provider";

interface BaseExecutionNodeProps extends NodeProps {
  icon: LucideIcon | string;
  name: string;
  description?: string;
  children?: React.ReactNode;
  onSettings?: () => void;
  onDoubleClick?: () => void;
}

export const BaseExecutionNode = React.memo(
  ({
    id,
    icon: Icon,
    name,
    description,
    children,
    onSettings,
    onDoubleClick,
  }: BaseExecutionNodeProps) => {
    const { setNodes, setEdges } = useReactFlow();
    const { statuses } = useWorkflowRealtime();
    const status = statuses[id] ?? "initial";

    const handleDelete = () => {
      setNodes((currentNodes) => {
        return currentNodes.filter((node) => node.id !== id);
      });

      setEdges((currentEdges) => {
        return currentEdges.filter(
          (edge) => edge.source !== id && edge.target !== id,
        );
      });
    };

    return (
      <WorkflowNodeToolbarWrapper
        name={name}
        description={description}
        onDelete={handleDelete}
        onSettings={onSettings}
      >
        <NodeStatusIndicator status={status} variant="border">
          <BaseNode status={status} onDoubleClick={onDoubleClick}>
            <BaseNodeContent>
              {typeof Icon === "string" ? (
                <Image
                  src={Icon}
                  alt={name}
                  width={16}
                  height={16}
                  className={Icon === "/openai.svg" ? "dark:invert" : undefined}
                />
              ) : (
                <Icon className="size-4 text-muted-foreground" />
              )}
              {children}
              <BaseHandle
                id="target-1"
                type="target"
                position={Position.Left}
              />
              <BaseHandle
                id="source-1"
                type="source"
                position={Position.Right}
              />
            </BaseNodeContent>
          </BaseNode>
        </NodeStatusIndicator>
      </WorkflowNodeToolbarWrapper>
    );
  },
);

BaseExecutionNode.displayName = "BaseExecutionNode";
