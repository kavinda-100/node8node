"use client";

import React from "react";
import {
  useCreateWorkflow,
  useSuspenseGetManyWorkflows,
} from "@/hooks/workflows/use-workflows";
import {
  EntityContainer,
  EntityHeader,
  EntityPagination,
  EntitySearch,
} from "@/components/entity-components";
import { useRouter } from "next/navigation";
import { useUpgradeModel } from "@/hooks/use-upgradeModel";
import { useWorkflowsParam } from "@/hooks/workflows/use-workflows-param";
import { useEntitySearch } from "@/hooks/use-entity-search";

const WorkflowsList = () => {
  const { query } = useSuspenseGetManyWorkflows();
  return (
    <>
      <h1>Workflows List</h1>
      {query.isLoading ? (
        <p>Loading...</p>
      ) : (
        <p>{JSON.stringify(query.data, null, 2)}</p>
      )}
    </>
  );
};
export default WorkflowsList;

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
