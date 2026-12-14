"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import NodeSelector from "@/components/workflows/node-selector";
import { useOpenNodeSelectorStore } from "@/store/workflows/use-open-node-selector-state";

export const AddEditorNodeButton = React.memo(() => {
  const { setOpen } = useOpenNodeSelectorStore();

  return (
    <NodeSelector>
      <Button
        onClick={() => setOpen(true)}
        size={"icon"}
        variant={"outline"}
        className={"bg-background cursor-pointer"}
      >
        <PlusIcon className={"size-5"} />
      </Button>
    </NodeSelector>
  );
});

AddEditorNodeButton.displayName = "AddEditorNodeButton";
