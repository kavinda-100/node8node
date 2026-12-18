"use client";

import React from "react";
import {
  useCreateWorkflow,
  useRemoveWorkflow,
  useSuspenseGetManyWorkflows,
} from "@/hooks/workflows/use-workflows";
import {
  EntityContainer,
  EntityEmptyView,
  EntityErrorView,
  EntityHeader,
  EntityItemView,
  EntityListView,
  EntityLoadingView,
  EntityPagination,
  EntitySearch,
} from "@/components/entity-components";
import { useRouter } from "next/navigation";
import { useUpgradeModel } from "@/hooks/use-upgradeModel";
import { useWorkflowsParam } from "@/hooks/workflows/use-workflows-param";
import { useEntitySearch } from "@/hooks/use-entity-search";
import { NodeIcon } from "@/components/nodes/node-icon";
import { formatDistanceToNow } from "date-fns";
import { EditWorkflowDialog } from "@/components/workflows/edit-workflow-dialog";

const Workflows = () => {
  const { query } = useSuspenseGetManyWorkflows();

  return (
    <EntityListView
      items={query.data.workflows}
      getKey={(workflow) => workflow.id}
      emptyView={<WorkflowsEmptyView />}
      renderItem={(workflow) => <WorkflowsItem workflow={workflow} />}
    />
  );
};
export default Workflows;

type WorkflowListItem = ReturnType<
  typeof useSuspenseGetManyWorkflows
>["query"]["data"]["workflows"][number];

export const WorkflowsItem = ({ workflow }: { workflow: WorkflowListItem }) => {
  const removeWorkflow = useRemoveWorkflow();
  const [editOpen, setEditOpen] = React.useState(false);

  return (
    <>
      <EntityItemView
        href={`/workflows/${workflow.id}`}
        title={workflow.name}
        description={workflow.description ?? ""}
        footerText={`Created ${formatDistanceToNow(new Date(workflow.createdAt), { addSuffix: true })} - Updated ${formatDistanceToNow(new Date(workflow.updatedAt), { addSuffix: true })}`}
        image={<NodeIcon type={workflow.nodes[0]?.type} />}
        onEdit={() => setEditOpen(true)}
        onRemove={() => removeWorkflow.mutate({ workflowId: workflow.id })}
        isRemoving={removeWorkflow.isPending}
      />
      <EditWorkflowDialog
        workflow={workflow}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  );
};

const WorkflowHeader = ({ disable }: { disable?: boolean }) => {
  const createWorkflowMutation = useCreateWorkflow();
  const { handlerError, modal } = useUpgradeModel();
  const router = useRouter();

  const handleCreateWorkflow = () => {
    createWorkflowMutation.mutate(undefined, {
      onSuccess: (data) => {
        router.push(`/workflows/${data.workflow.id}`);
      },
      onError: (error) => {
        handlerError(error);
      },
    });
  };
  return (
    <>
      {modal}
      <EntityHeader
        title={"Workflows"}
        description={"Manage your workflows here."}
        newButtonLabel={"New Workflow"}
        onNew={handleCreateWorkflow}
        disabled={createWorkflowMutation.isPending || disable}
        isCreating={createWorkflowMutation.isPending}
      />
    </>
  );
};

export const WorkflowsContainer = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <EntityContainer
      header={<WorkflowHeader />}
      search={<WorkflowSearch />}
      pagination={<WorkflowPagination />}
    >
      {children}
    </EntityContainer>
  );
};

export const WorkflowSearch = () => {
  const [params, setParams] = useWorkflowsParam();
  const { searchValue, onSearchChange } = useEntitySearch({
    params,
    setParams,
  });

  return (
    <EntitySearch
      value={searchValue}
      onChange={onSearchChange}
      placeholder={"Search workflows..."}
    />
  );
};

export const WorkflowPagination = () => {
  const { query } = useSuspenseGetManyWorkflows();
  const [params, setParams] = useWorkflowsParam();

  return (
    <EntityPagination
      disabled={query.isFetching}
      page={query.data.currentPage}
      totalPages={query.data.totalPages}
      onPageChange={(page) => setParams({ ...params, page })}
    />
  );
};

export const WorkflowsLoadingView = () => {
  return <EntityLoadingView entity={"workflows"} />;
};

export const WorkflowsErrorView = () => {
  return (
    <EntityErrorView
      entity={"workflows"}
      message={"An error occurred while fetching workflows."}
    />
  );
};

export const WorkflowsEmptyView = () => {
  const createWorkflow = useCreateWorkflow();
  const { handlerError, modal } = useUpgradeModel();
  const router = useRouter();

  const handleCreateWorkflow = () => {
    createWorkflow.mutate(undefined, {
      onSuccess: (data) => {
        router.push(`/workflows/${data.workflow.id}`);
      },
      onError: (error) => {
        handlerError(error);
      },
    });
  };

  return (
    <>
      {modal}
      <EntityEmptyView
        emptyTitle={"No workflows found"}
        emptyDescription={
          "No workflows to be found or you haven't created any yet. Click the button below to create a workflow."
        }
        onNew={handleCreateWorkflow}
        loading={createWorkflow.isPending}
      />
    </>
  );
};
