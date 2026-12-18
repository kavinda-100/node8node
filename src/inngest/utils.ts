import { inngest } from "./client";
import { createId } from "@paralleldrive/cuid2";
import { EXECUTE_WORKFLOW_EVENT_ID } from "@/inngest/functions/workflows";
import { db } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { NonRetriableError } from "inngest";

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
  status: "RUNNING" | "SUCCESS" | "FAILED";
  error?: string;
  errorStack?: string;
  output?: Record<string, unknown>;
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
  } = data;

  // Normalize values exactly as they would be sent over JSON, while storing an
  // object in the JSON column rather than a JSON-encoded string.
  const jsonOutput: Prisma.InputJsonValue | undefined =
    output === undefined ? undefined : JSON.parse(JSON.stringify(output));
  const identity = { executionId, workflowId, inngestEventId };

  if (status === "RUNNING") {
    const existing = await db.execution.findUnique({ where: { executionId } });
    if (existing) {
      if (
        existing.workflowId !== workflowId ||
        existing.inngestEventId !== inngestEventId
      ) {
        throw new NonRetriableError(
          "Execution ID already belongs to another run",
        );
      }
      return;
    }
    await db.execution.create({
      data: { ...identity, status, output: jsonOutput },
    });
    return;
  }

  const result = await db.execution.updateMany({
    where: { ...identity, status: "RUNNING" },
    data: {
      status,
      error:
        status === "FAILED" ? (error ?? "Workflow execution failed") : null,
      errorStack: status === "FAILED" ? (errorStack ?? null) : null,
      output: jsonOutput,
      completedAt: new Date(),
    },
  });
  if (result.count === 0) {
    const existing = await db.execution.findUnique({ where: { executionId } });
    if (
      existing?.workflowId === workflowId &&
      existing.inngestEventId === inngestEventId &&
      existing.status === status
    )
      return;
    throw new NonRetriableError(
      "Execution record missing or belongs to another run",
    );
  }
};
