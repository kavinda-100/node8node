"use client";

import { useTRPC } from "@/trpc/client";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { useWorkflowsParam } from "@/hooks/workflows/use-workflows-param";

export function useSuspenseGetManyWorkflows() {
  const trpc = useTRPC();
  const [params] = useWorkflowsParam();

  const query = useSuspenseQuery(trpc.workflows.getMany.queryOptions(params));

  return {
    query,
  };
}

export function useSuspenseGetOneWorkflow(id: string) {
  const trpc = useTRPC();

  return useSuspenseQuery(
    trpc.workflows.getOne.queryOptions({ workflowId: id }),
  );
}

export function useCreateWorkflow() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useMutation(
    trpc.workflows.create.mutationOptions({
      onSuccess: (data) => {
        void queryClient.invalidateQueries({
          queryKey: trpc.workflows.getMany.queryKey(),
        });
        toast.add({
          type: "success",
          title: `${data.workflow.name} created`,
          description: `New workflow created successfully`,
        });
      },
      onError: (error) => {
        console.error("Failed to create workflows", error);
        toast.add({
          type: "error",
          title: "Failed to create workflows",
          description: error.message,
        });
      },
    }),
  );
}

export function useRemoveWorkflow() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useMutation(
    trpc.workflows.remove.mutationOptions({
      onSuccess: (data) => {
        void queryClient.invalidateQueries({
          queryKey: trpc.workflows.getMany.queryKey(),
        });
        void queryClient.invalidateQueries({
          queryKey: trpc.workflows.getOne.queryKey(),
        });
        toast.add({
          type: "success",
          title: `${data.workflow.name} removed`,
          description: `Workflow removed successfully`,
        });
      },
      onError: (error) => {
        toast.add({
          type: "error",
          title: "Failed to remove workflow",
          description: error.message,
        });
      },
    }),
  );
}

export function useUpdateWorkflow() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useMutation(
    trpc.workflows.update.mutationOptions({
      onSuccess: (data) => {
        void queryClient.invalidateQueries({
          queryKey: trpc.workflows.getMany.queryKey(),
        });
        void queryClient.invalidateQueries({
          queryKey: trpc.workflows.getOne.queryKey(),
        });
        toast.add({ type: "success", title: `${data.workflow.name} updated` });
      },
      onError: (error) => {
        toast.add({
          type: "error",
          title: "Failed to update workflow",
          description: error.message,
        });
      },
    }),
  );
}

export function useUpdateWorkflowCanvas() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useMutation(
    trpc.workflows.updateCanvas.mutationOptions({
      onSuccess: (data) => {
        void queryClient.invalidateQueries({
          queryKey: trpc.workflows.getMany.queryKey(),
        });
        void queryClient.invalidateQueries({
          queryKey: trpc.workflows.getOne.queryKey(),
        });
        toast.add({ type: "success", title: `${data.name} canvas updated` });
      },
      onError: (error) => {
        toast.add({
          type: "error",
          title: "Failed to update workflow canvas",
          description: error.message,
        });
      },
    }),
  );
}

export function useExecuteWorkflow() {
  const trpc = useTRPC();

  return useMutation(
    trpc.workflows.execute.mutationOptions({
      onSuccess: (data) => {
        toast.add({
          type: "success",
          title: data.message,
          description: `Workflow name: "${data.workflow.name}"`,
        });
      },
      onError: (error) => {
        toast.add({
          type: "error",
          title: "Failed to execute workflow",
          description: error.message,
        });
      },
    }),
  );
}
