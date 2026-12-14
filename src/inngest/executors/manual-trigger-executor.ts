import { NodeExecutor } from "@/inngest/types";

type ManualTriggerData = Record<string, unknown>;

export const manualTriggerExecutor: NodeExecutor<ManualTriggerData> = async ({
  nodeId,
  context,
  step,
  userId,
  workflowId,
}) => {
  const result = step.run("manual-trigger", async () => context);

  return result;
};
