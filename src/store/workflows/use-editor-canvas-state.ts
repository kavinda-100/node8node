"use client";

import { create } from "zustand";
import type { ReactFlowInstance } from "@xyflow/react";

type EditorCanvasStateStoreType = {
  reactFlowInstance: ReactFlowInstance | null;
  setReactFlowInstance: (reactFlowInstance: ReactFlowInstance | null) => void;
};

export const useEditorCanvasStateStore = create<EditorCanvasStateStoreType>(
  (set) => ({
    reactFlowInstance: null,
    setReactFlowInstance: (reactFlowInstance) => set({ reactFlowInstance }),
  }),
);
