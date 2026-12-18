"use client";

import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { formatDistanceToNow } from "date-fns";
import { NodeIcon } from "@/components/nodes/node-icon";
import {
  EntityContainer,
  EntityEmptyView,
  EntityErrorView,
  EntityHeader,
  EntityItemView,
  EntityListView,
  EntityLoadingView,
  EntityPagination,
} from "@/components/entity-components";
import { ExecutionStatusBadge } from "@/components/executions/execution-status";
import { useExecutionsParam } from "@/hooks/executions/use-executions-param";
import { useSuspenseGetManyExecutions } from "@/hooks/executions/use-executions";

export default function Executions() {
  const [params] = useExecutionsParam();
  return (
    <EntityContainer
      header={
        <EntityHeader
          title="Executions"
          description="View your workflow execution history."
        />
      }
      pagination={
        <ErrorBoundary fallback={null} resetKeys={[params.page, params.limit]}>
          <Suspense fallback={null}>
            <ExecutionsPagination />
          </Suspense>
        </ErrorBoundary>
      }
    >
      <ErrorBoundary
        fallback={<ExecutionsErrorView />}
        resetKeys={[params.page, params.limit]}
      >
        <Suspense fallback={<ExecutionsLoadingView />}>
          <ExecutionsList />
        </Suspense>
      </ErrorBoundary>
    </EntityContainer>
  );
}

function ExecutionsList() {
  const { data } = useSuspenseGetManyExecutions();
  return (
    <EntityListView
      items={data.executions}
      getKey={(execution) => execution.id}
      emptyView={
        <EntityEmptyView
          emptyTitle="No executions found"
          emptyDescription="Run a workflow to see its execution history here."
        />
      }
      renderItem={(execution) => (
        <EntityItemView
          href={`/executions/${execution.id}`}
          title={execution.workflow.name}
          description={`Execution ${execution.executionId}`}
          footerText={`Started ${formatDistanceToNow(new Date(execution.startedAt), { addSuffix: true })}`}
          image={<NodeIcon type={execution.workflow.nodes[0]?.type} />}
          actions={<ExecutionStatusBadge status={execution.status} />}
        />
      )}
    />
  );
}

function ExecutionsPagination() {
  const [params, setParams] = useExecutionsParam();
  const query = useSuspenseGetManyExecutions();
  return (
    <EntityPagination
      page={query.data.currentPage}
      totalPages={query.data.totalPages}
      disabled={query.isFetching}
      onPageChange={(page) => void setParams({ ...params, page })}
    />
  );
}

export function ExecutionsLoadingView() {
  return <EntityLoadingView entity="executions" />;
}
export function ExecutionsErrorView() {
  return (
    <EntityErrorView
      entity="executions"
      message="An error occurred while fetching executions."
    />
  );
}
