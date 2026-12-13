"use client";

import React from "react";
import { NodeProps } from "@xyflow/react";
import { PlaceholderNode } from "@/components/react-flow/placeholder-node";
import { PlusIcon } from "lucide-react";
import WorkflowNode from "@/components/nodes/workflow-node";

export const InitialNode = React.memo((props: NodeProps) => {
  return (
    <WorkflowNode showToolbar={false}>
      <PlaceholderNode {...props}>
        <div className={"cursor-pointer flex items-center justify-center"}>
          <PlusIcon className={"size-4"} />
        </div>
      </PlaceholderNode>
    </WorkflowNode>
  );
});

InitialNode.displayName = "InitialNode";
