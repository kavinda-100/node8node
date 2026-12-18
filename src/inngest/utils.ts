import { inngest } from "./client";
import { createId } from "@paralleldrive/cuid2";
import { EXECUTE_WORKFLOW_EVENT_ID } from "@/inngest/functions/workflows";
import type { ExecutionStatus } from "@/generated/prisma/enums";
import { db } from "@/lib/prisma";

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

type SaveWorkflowExecutionData = {
  executionId: string;
  workflowId: string;
  inngestEventId: string;
  status: ExecutionStatus;
  error?: string;
  errorStack?: string;
  output?: Record<string, any>; // initialContext
  completedAt?: Date;
};
/**
 * Saves the workflow execution data to the database.
 * This function is used to update or create a workflow execution record with the provided data.
 * @param data {SaveWorkflowExecutionData} - The data to save for the workflow execution.
 */
export const saveWorkflowExecution = async (
  data: SaveWorkflowExecutionData,
) => {
  const {
    executionId,
    workflowId,
    inngestEventId,
    status,
    error,
    errorStack,
    output,
    completedAt,
  } = data;

  try {
    await db.execution.upsert({
      where: { executionId },
      update: {
        status,
        error,
        errorStack,
        output: JSON.stringify(output),
        completedAt,
      },
      create: {
        executionId,
        workflowId,
        inngestEventId,
        status,
        error,
        errorStack,
        output: JSON.stringify(output),
        completedAt,
      },
    });
  } catch (e) {
    // silently catch the error to avoid crashing the workflow execution, but log it for debugging purposes
    console.log("Error saving workflow execution:", e);
  }
};
