import { realtime } from "inngest";
import { z } from "zod";

export const nodeStatusSchema = z.object({
  nodeId: z.string(),
  executionId: z.string(),
  status: z.enum(["loading", "success", "error"]),
});

export const workflowChannel = realtime.channel({
  name: ({ workflowId }: { workflowId: string }) => `workflow:${workflowId}`,
  topics: {
    nodeStatus: {
      schema: nodeStatusSchema,
    },
  },
});
