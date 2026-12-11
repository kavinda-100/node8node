"use client";

import React from "react";
import { useSuspenseGetManyWorkflows } from "@/hooks/workflows/use-workflows";

const WorkflowsList = () => {
  const { query, setLimit, setPage } = useSuspenseGetManyWorkflows();
  return (
    <div>
      <h1>Workflows List</h1>
      {query.isLoading ? (
        <p>Loading...</p>
      ) : (
        <p>{JSON.stringify(query.data, null, 2)}</p>
      )}
    </div>
  );
};
export default WorkflowsList;
