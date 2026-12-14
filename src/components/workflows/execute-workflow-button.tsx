"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FlaskConicalIcon } from "lucide-react";
import { useExecuteWorkflow } from "@/hooks/workflows/use-workflows";

type ExecuteWorkflowButtonProps = {
  workflowId: string;
};

const ExecuteWorkflowButton: React.FC<ExecuteWorkflowButtonProps> = ({
  workflowId,
}) => {
  const executeWorkflow = useExecuteWorkflow();

  const handleExecuteWorkflow = () => {
    executeWorkflow.mutate({ workflowId });
  };

  return (
    <Button
      size={"lg"}
      onClick={handleExecuteWorkflow}
      disabled={executeWorkflow.isPending}
      className={"cursor-pointer"}
    >
      <FlaskConicalIcon className="mr-2 size-4" />
      {executeWorkflow.isPending ? "Executing..." : "Execute Workflow"}
    </Button>
  );
};
export default ExecuteWorkflowButton;
