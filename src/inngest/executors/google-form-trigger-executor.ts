import { NodeExecutor } from "@/inngest/types";

type GoogleFormTriggerData = Record<string, unknown>;

export const googleFormTriggerExecutor: NodeExecutor<
  GoogleFormTriggerData
> = async ({ context, step }) => {
  return step.run("google-form-trigger", async () => context);
};
