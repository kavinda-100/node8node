"use client";

import { useExecutionsParam } from "@/hooks/executions/use-executions-param";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";

export function useSuspenseGetManyExecutions() {
  const trpc = useTRPC();
  const [params] = useExecutionsParam();
  return useSuspenseQuery(trpc.execution.getMany.queryOptions(params));
}

// id is the execution row's primary key, not the workflow correlation UUID.
export function useSuspenseGetOneExecution(id: string) {
  const trpc = useTRPC();
  return useSuspenseQuery(trpc.execution.getOne.queryOptions({ id }));
}
