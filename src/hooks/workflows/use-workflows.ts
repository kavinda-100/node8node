"use client";

import { useTRPC } from "@/trpc/client";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import React from "react";
import { toast } from "@/components/ui/toast";

export function useSuspenseGetManyWorkflows() {
  const trpc = useTRPC();
  const [limit, setLimit] = React.useState(10);
  const [page, setPage] = React.useState(1);

  const query = useSuspenseQuery(
    trpc.workflows.getMany.queryOptions({
      limit: limit,
      page: page,
    }),
  );

  return {
    query,
    setLimit,
    setPage,
  };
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
