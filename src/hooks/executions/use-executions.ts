"use client";

import { useExecutionsParam } from "@/hooks/executions/use-executions-param";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";

export function useSuspenseGetManyExecutions() {
  const trpc = useTRPC();
  const [params] = useExecutionsParam();
  return useSuspenseQuery({
    ...trpc.execution.getMany.queryOptions(params),
    refetchInterval: 5000,
  });
}

// id is the execution row's primary key, not the workflow correlation UUID.
export function useSuspenseGetOneExecution(id: string) {
  const trpc = useTRPC();
  return useSuspenseQuery({
    ...trpc.execution.getOne.queryOptions({ id }),
    refetchInterval: (query) =>
      query.state.data?.status === "INITIAL" ||
      query.state.data?.status === "RUNNING"
        ? 5000
        : false,
  });
}
