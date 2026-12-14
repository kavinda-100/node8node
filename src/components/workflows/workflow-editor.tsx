"use client";

import React from "react";
import {
  useSuspenseGetOneWorkflow,
  useUpdateWorkflowCanvas,
} from "@/hooks/workflows/use-workflows";
import {
  EntityErrorView,
  EntityLoadingView,
} from "@/components/entity-components";
import WorkflowEditorHeader from "@/components/workflows/workflow-editor-header";
import Editor from "@/components/workflows/editor";
import { useEditorCanvasStateStore } from "@/store/workflows/use-editor-canvas-state";

const WorkflowEditor = ({ workflowId }: { workflowId: string }) => {
  const { data: workflow } = useSuspenseGetOneWorkflow(workflowId);
  const { reactFlowInstance } = useEditorCanvasStateStore();
  const updateCanvasMutation = useUpdateWorkflowCanvas();

  const handleSaveCanvas = () => {
    if (!reactFlowInstance) {
      return;
    }
    const nodes = reactFlowInstance.getNodes();
    const edges = reactFlowInstance.getEdges();

    updateCanvasMutation.mutate({
      workflowId: workflowId,
      nodes,
      edges,
    });
  };
  return (
    <>
      <WorkflowEditorHeader
        workflowName={workflow.data.workflow.name}
        workflowId={workflowId}
        onSave={handleSaveCanvas}
        saving={updateCanvasMutation.isPending}
      />
      <Editor
        initialNodes={workflow.data.nodes}
        initialEdges={workflow.data.edges}
        workflowId={workflowId}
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
