"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRealtime, type ClientSubscriptionToken } from "inngest/react";
import {
  nodeStatusSchema,
  workflowChannel,
} from "@/inngest/channels/workflow-channel";
import type { NodeStatus } from "@/components/react-flow/node-status-indicator";

type RealtimeState = {
  statuses: Record<string, NodeStatus>;
  connectionStatus: string;
  beginExecution: (executionId: string) => void;
};

const WorkflowRealtimeContext = createContext<RealtimeState | null>(null);

async function getToken(workflowId: string): Promise<ClientSubscriptionToken> {
  const response = await fetch("/api/realtime/workflow", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workflowId }),
    cache: "no-store",
  });
  if (!response.ok)
    throw new Error(
      `Unable to subscribe to workflow updates (${response.status})`,
    );
  return response.json();
}

export function WorkflowRealtimeProvider({
  workflowId,
  children,
}: {
  workflowId: string;
  children: ReactNode;
}) {
  const [executionId, setExecutionId] = useState<string | null>(null);
  const { messages, connectionStatus, error, reset } = useRealtime({
    channel: workflowChannel({ workflowId }),
    topics: ["nodeStatus"] as const,
    token: () => getToken(workflowId),
    autoCloseOnTerminal: false,
    pauseOnHidden: false,
    historyLimit: null,
  });

  const statuses = useMemo(() => {
    const updates: Record<string, NodeStatus> = {};
    for (const message of messages.all) {
      if (message.topic !== "nodeStatus") continue;
      const parsed = nodeStatusSchema.safeParse(message.data);
      if (!parsed.success) continue;
      if (executionId && parsed.data.executionId !== executionId) continue;
      updates[parsed.data.nodeId] = parsed.data.status;
    }
    return updates;
  }, [messages.all, executionId]);

  useEffect(() => {
    if (error) console.error("Workflow realtime subscription failed:", error);
  }, [error]);

  const beginExecution = (id: string) => {
    setExecutionId(id);
    reset();
  };

  return (
    <WorkflowRealtimeContext.Provider
      value={{ statuses, connectionStatus, beginExecution }}
    >
      {children}
    </WorkflowRealtimeContext.Provider>
  );
}

export function useWorkflowRealtime() {
  const context = useContext(WorkflowRealtimeContext);
  if (!context) throw new Error("Workflow realtime provider is missing");
  return context;
}
