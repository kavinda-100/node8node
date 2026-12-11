import React, { Suspense } from "react";
import { prefetchWorkflows } from "@/app/(dashboard)/(rest)/workflows/prefetch";
import { HydrateClient } from "@/trpc/server";
import { ErrorBoundary } from "react-error-boundary";
import WorkflowsList, {
  WorkflowsContainer,
} from "@/components/workflows/workflows-list";

const Page = () => {
  prefetchWorkflows({});

  return (
    <WorkflowsContainer>
      <HydrateClient>
        <ErrorBoundary fallback={<p>Error loading workflows</p>}>
          <Suspense fallback={<p>Loading workflows...</p>}>
            <WorkflowsList />
          </Suspense>
        </ErrorBoundary>
      </HydrateClient>
    </WorkflowsContainer>
  );
};
export default Page;
