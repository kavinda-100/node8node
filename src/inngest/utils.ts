import { inngest } from "./client";
import { createId } from "@paralleldrive/cuid2";
import { EXECUTE_WORKFLOW_EVENT_ID } from "@/inngest/functions/workflows";

/**
 * Abstracted function to send a workflow execution event to Inngest.
 * This function is used to trigger a workflow execution with the provided data.
 * @param data - The data to send with the workflow execution event.
 * {workflowId: string, userId: string, executionId: string} is required, and any additional data can be included as needed.
 */
export const sendWorkflowExecution = async (data: {
  workflowId: string;
  userId: string;
  executionId: string;
  [key: string]: any;
}) => {
  return inngest.send({
    name: EXECUTE_WORKFLOW_EVENT_ID,
    id: createId(),
    data,
  });
};
