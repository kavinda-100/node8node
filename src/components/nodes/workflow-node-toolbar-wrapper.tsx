import React from "react";
import { NodeToolbar, Position } from "@xyflow/react";
import { Button } from "@/components/ui/button";
import { SettingsIcon, TrashIcon } from "lucide-react";

interface WorkflowNodeProps {
  children: React.ReactNode;
  showToolbar?: boolean;
  onDelete?: () => void;
  onSettings?: () => void;
  name?: string;
  description?: string;
}

const WorkflowNodeToolbarWrapper: React.FC<WorkflowNodeProps> = ({
  children,
  showToolbar = true,
  onDelete,
  onSettings,
  name,
  description,
}) => {
  return (
    <>
      {showToolbar && (
        <NodeToolbar>
          <Button variant="ghost" size="icon" onClick={onSettings}>
            <SettingsIcon className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onDelete}>
            <TrashIcon className="size-4" />
          </Button>
        </NodeToolbar>
      )}
      {children}
      {!!name && (
        <NodeToolbar
          position={Position.Bottom}
          isVisible={true}
          className={"pointer-events-none max-w-50 text-center"}
        >
          <p className={"text-sm font-normal"}>{name}</p>
          {!!description && (
            <p className={"text-xs truncate text-muted-foreground"}>
              {description}
            </p>
          )}
        </NodeToolbar>
      )}
    </>
  );
};
export default WorkflowNodeToolbarWrapper;
