import React from "react";
import { Button } from "@/components/ui/button";
import { FlaskConicalIcon } from "lucide-react";

type ExecuteWorkflowButtonProps = {
  workflowId: string;
};

const ExecuteWorkflowButton: React.FC<ExecuteWorkflowButtonProps> = ({
  workflowId,
}) => {
  return (
    <Button size={"lg"} onClick={() => {}} disabled={false}>
      <FlaskConicalIcon className="mr-2 size-4" />
      Execute Workflow
    </Button>
  );
};
export default ExecuteWorkflowButton;
