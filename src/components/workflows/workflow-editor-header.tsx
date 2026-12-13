import React from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Link from "next/link";

interface WorkflowEditorHeaderProps {
  workflowName: string;
  workflowId: string;
  onSave?: () => void;
  saving?: boolean;
}

const WorkflowEditorHeader = ({
  workflowName,
  workflowId,
  onSave,
  saving,
}: WorkflowEditorHeaderProps) => {
  return (
    <>
      <header className="flex min-h-18 h-auto shrink-0 items-center justify-between border-b px-4">
        <div className={"flex flex-row items-center gap-4"}>
          <SidebarTrigger />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <Link href="/workflows" prefetch>
                  Workflows
                </Link>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <Link href={`/workflows/${workflowId}`} prefetch>
                  {workflowName}
                </Link>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className={"flex flex-row items-center gap-4"}>
          <ModeToggle />
          {onSave && (
            <Button variant={"default"} onClick={onSave} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          )}
        </div>
      </header>
    </>
  );
};
export default WorkflowEditorHeader;
