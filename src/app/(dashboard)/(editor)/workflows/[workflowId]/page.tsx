import React, { Suspense } from "react";
import { prefetchOneWorkflow } from "@/app/(dashboard)/(editor)/workflows/[workflowId]/prefetch";
import { ErrorBoundary } from "react-error-boundary";
import { HydrateClient } from "@/trpc/server";
import WorkflowEditor, {
  WorkflowEditorError,
  WorkflowEditorLoading,
} from "@/components/workflows/workflow-editor";

interface PageProps {
  params: Promise<{
    workflowId: string;
  }>;
}

const Page = async ({ params }: PageProps) => {
  const { workflowId } = await params;
  prefetchOneWorkflow({ workflowId });

  return (
    <HydrateClient>
      <ErrorBoundary fallback={<WorkflowEditorError />}>
        <Suspense fallback={<WorkflowEditorLoading />}>
          <WorkflowEditor workflowId={workflowId} />
        </Suspense>
      </ErrorBoundary>
    </HydrateClient>
  );
};
export default Page;
