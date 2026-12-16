"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FlaskConicalIcon } from "lucide-react";
import { useExecuteWorkflow } from "@/hooks/workflows/use-workflows";
import { useWorkflowRealtime } from "./workflow-realtime-provider";

type ExecuteWorkflowButtonProps = {
  workflowId: string;
};

const ExecuteWorkflowButton: React.FC<ExecuteWorkflowButtonProps> = ({
  workflowId,
}) => {
  const executeWorkflow = useExecuteWorkflow();
  const { connectionStatus, beginExecution } = useWorkflowRealtime();

  const handleExecuteWorkflow = () => {
    const executionId = crypto.randomUUID();
    beginExecution(executionId);
    executeWorkflow.mutate({ workflowId, executionId });
  };

  return (
    <Button
      size={"lg"}
      onClick={handleExecuteWorkflow}
      disabled={executeWorkflow.isPending || connectionStatus !== "open"}
      title={
        connectionStatus !== "open"
          ? "Connecting to workflow updates"
          : undefined
      }
      className={"cursor-pointer"}
    >
      <FlaskConicalIcon className="mr-2 size-4" />
      {executeWorkflow.isPending ? "Executing..." : "Execute Workflow"}
    </Button>
  );
};
export default ExecuteWorkflowButton;
