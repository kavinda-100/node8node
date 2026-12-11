"use client";

import { useQueryStates } from "nuqs";
import { workflowParams } from "@/lib/nuqs";

export function useWorkflowsParam() {
  return useQueryStates(workflowParams);
}
