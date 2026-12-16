import { NodeExecutor } from "@/inngest/types";

type ManualTriggerData = Record<string, unknown>;

export const manualTriggerExecutor: NodeExecutor<ManualTriggerData> = async ({
  context,
  step,
}) => {
  return step.run("manual-trigger", async () => context);
};
