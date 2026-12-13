"use client";

import React from "react";
import { useSuspenseGetOneWorkflow } from "@/hooks/workflows/use-workflows";
import {
  EntityErrorView,
  EntityLoadingView,
} from "@/components/entity-components";
import WorkflowEditorHeader from "@/components/workflows/workflow-editor-header";
import Editor from "@/components/workflows/editor";

const WorkflowEditor = ({ workflowId }: { workflowId: string }) => {
  const { data: workflow } = useSuspenseGetOneWorkflow(workflowId);
  return (
    <>
      <WorkflowEditorHeader
        workflowName={workflow.data.workflow.name}
        workflowId={workflow.data.workflow.id}
        onSave={() => {}}
        saving={false}
      />
      <Editor
        initialNodes={workflow.data.nodes}
        initialEdges={workflow.data.edges}
      />
    </>
  );
};
export default WorkflowEditor;

export const WorkflowEditorLoading = () => {
  return <EntityLoadingView entity={"Workflow"} />;
};

export const WorkflowEditorError = () => {
  return (
    <EntityErrorView
      entity={"Workflow"}
      message={"Something went wrong while loading the workflow."}
    />
  );
};
