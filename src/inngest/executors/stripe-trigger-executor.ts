import { NodeExecutor } from "@/inngest/types";

export const stripeTriggerExecutor: NodeExecutor<
  Record<string, unknown>
> = async ({ context, step }) => {
  return step.run("stripe-trigger", async () => context);
};
