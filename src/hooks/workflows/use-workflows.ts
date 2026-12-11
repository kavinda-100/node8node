"use client";

import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import React from "react";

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
