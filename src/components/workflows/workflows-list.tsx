"use client";

import React from "react";
import {
  useCreateWorkflow,
  useSuspenseGetManyWorkflows,
} from "@/hooks/workflows/use-workflows";
import { EntityContainer, EntityHeader } from "@/components/entity-components";
import { useRouter } from "next/navigation";
import { useUpgradeModel } from "@/hooks/use-upgradeModel";

const WorkflowsList = () => {
  const { query, setLimit, setPage } = useSuspenseGetManyWorkflows();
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
      search={<></>}
      pagination={<></>}
    >
      {children}
    </EntityContainer>
  );
};
