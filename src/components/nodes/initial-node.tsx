"use client";

import React from "react";
import { NodeProps } from "@xyflow/react";
import { PlaceholderNode } from "@/components/react-flow/placeholder-node";
import { PlusIcon } from "lucide-react";
import WorkflowNodeToolbarWrapper from "@/components/nodes/workflow-node-toolbar-wrapper";
import { useOpenNodeSelectorStore } from "@/store/workflows/use-open-node-selector-state";

export const InitialNode = React.memo((props: NodeProps) => {
  const { setOpen } = useOpenNodeSelectorStore();

  return (
    <WorkflowNodeToolbarWrapper showToolbar={false}>
      <PlaceholderNode {...props} onClick={() => setOpen(true)}>
        <div className={"cursor-pointer flex items-center justify-center"}>
          <PlusIcon className={"size-4"} />
        </div>
      </PlaceholderNode>
    </WorkflowNodeToolbarWrapper>
  );
});

InitialNode.displayName = "InitialNode";
