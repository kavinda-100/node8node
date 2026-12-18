"use client";

import { executionParams } from "@/lib/nuqs";
import { useQueryStates } from "nuqs";

export function useExecutionsParam() {
  return useQueryStates(executionParams);
}
