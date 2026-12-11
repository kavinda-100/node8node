"use client";

import React from "react";
import UpgradeModel from "@/components/upgrade-model";
import { TRPCClientError } from "@trpc/client";

export function useUpgradeModel() {
  const [open, setOpen] = React.useState(false);

  const handlerError = (error: unknown) => {
    if (error instanceof TRPCClientError) {
      if (error?.data?.code === "FORBIDDEN") {
        setOpen(true);
        return true;
      }
    }
    return false;
  };

  const modal = <UpgradeModel open={open} onOpenChange={setOpen} />;

  return {
    handlerError,
    modal,
  };
}
