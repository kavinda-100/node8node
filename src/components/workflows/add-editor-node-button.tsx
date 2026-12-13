"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";

export const AddEditorNodeButton = React.memo(() => {
  return (
    <Button
      onClick={() => {}}
      size={"icon"}
      variant={"outline"}
      className={"bg-background cursor-pointer"}
    >
      <PlusIcon className={"size-5"} />
    </Button>
  );
});

AddEditorNodeButton.displayName = "AddEditorNodeButton";
