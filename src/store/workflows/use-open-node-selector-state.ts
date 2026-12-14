"use client";

import { create } from "zustand";

type OpenNodeSelectorStoreType = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

export const useOpenNodeSelectorStore = create<OpenNodeSelectorStoreType>(
  (set) => ({
    open: false,
    setOpen: (open: boolean) => set({ open }),
  }),
);
