import React, { Suspense } from "react";
import { prefetchWorkflows } from "@/app/(dashboard)/(rest)/workflows/prefetch";
import { HydrateClient } from "@/trpc/server";
import { ErrorBoundary } from "react-error-boundary";
import WorkflowsList, {
  WorkflowsContainer,
} from "@/components/workflows/workflows-list";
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
