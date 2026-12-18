import { Suspense } from "react";
import type { SearchParams } from "nuqs/server";
import { ErrorBoundary } from "react-error-boundary";
import Executions, {
  ExecutionsErrorView,
  ExecutionsLoadingView,
} from "@/components/executions/executions";
import { executionParamsLoader } from "@/lib/nuqs";
import { HydrateClient, prefetch, trpc } from "@/trpc/server";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense fallback={<ExecutionsLoadingView />}>
      <ExecutionsPage searchParams={searchParams} />
    </Suspense>
  );
}

async function ExecutionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = executionParamsLoader(await searchParams);
  prefetch(trpc.execution.getMany.queryOptions(params));
  return (
    <HydrateClient>
      <ErrorBoundary fallback={<ExecutionsErrorView />}>
        <Suspense fallback={<ExecutionsLoadingView />}>
          <Executions />
        </Suspense>
      </ErrorBoundary>
    </HydrateClient>
  );
}
