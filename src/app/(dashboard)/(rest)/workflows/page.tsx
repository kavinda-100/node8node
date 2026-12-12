import React, { Suspense } from "react";
import { prefetchWorkflows } from "@/app/(dashboard)/(rest)/workflows/prefetch";
import { HydrateClient } from "@/trpc/server";
import { ErrorBoundary } from "react-error-boundary";
import Workflows, {
  WorkflowsContainer,
  WorkflowsErrorView,
  WorkflowsLoadingView,
} from "@/components/workflows/workflows";
import { SearchParams } from "nuqs/server";
import { workflowParamsLoader } from "@/lib/nuqs";

type Props = {
  searchParams: Promise<SearchParams>;
};

const Page = async (props: Props) => {
  const searchParams = await props.searchParams;
  const params = workflowParamsLoader(searchParams);
  prefetchWorkflows(params);

  return (
    <WorkflowsContainer>
      <HydrateClient>
        <ErrorBoundary fallback={<WorkflowsErrorView />}>
          <Suspense fallback={<WorkflowsLoadingView />}>
            <Workflows />
          </Suspense>
        </ErrorBoundary>
      </HydrateClient>
    </WorkflowsContainer>
  );
};
export default Page;
