import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import ExecutionDetail, {
  ExecutionErrorView,
  ExecutionLoadingView,
} from "@/components/executions/execution-detail";
import { HydrateClient, prefetch, trpc } from "@/trpc/server";

type Props = { params: Promise<{ executionId: string }> };

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<ExecutionLoadingView />}>
      <ExecutionPage params={params} />
    </Suspense>
  );
}

async function ExecutionPage({ params }: Props) {
  const { executionId } = await params;
  prefetch(trpc.execution.getOne.queryOptions({ id: executionId }));
  return (
    <HydrateClient>
      <ErrorBoundary fallback={<ExecutionErrorView />}>
        <Suspense fallback={<ExecutionLoadingView />}>
          <ExecutionDetail id={executionId} />
        </Suspense>
      </ErrorBoundary>
    </HydrateClient>
  );
}
