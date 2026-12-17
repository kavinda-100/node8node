"use client";

import { credentialParams } from "@/lib/nuqs";
import { useQueryStates } from "nuqs";

export function useCredentialsParam() {
  return useQueryStates(credentialParams);
}
