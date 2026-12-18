import { inngest } from "@/inngest/client";
import { NonRetriableError } from "inngest";
import { db } from "@/lib/prisma";
import { topologicalSort } from "@/inngest/sort";
import { getExecutor } from "@/inngest/executors/executor-registry";
import { WorkflowContext } from "@/inngest/types";
import { workflowChannel } from "@/inngest/channels/workflow-channel";
import { saveWorkflowExecution } from "@/inngest/utils";

export const EXECUTE_WORKFLOW_EVENT_ID = "app/workflow.execute";

export const executeWorkflow = inngest.createFunction(
  {
    id: "execute-workflow",
    triggers: { event: EXECUTE_WORKFLOW_EVENT_ID },
    onFailure: async ({ event, error, step }) => {
      const original = event.data.event;
      const { workflowId, userId, executionId } = original.data;
      if (!workflowId || !userId || !executionId || !original.id) {
        console.error("Cannot record workflow failure: invalid event", error);
        return;
      }
      await step.run("record-workflow-failure", async () => {
        const workflow = await db.workflow.findUnique({
          where: { id: workflowId, userId },
          select: { id: true },
        });
        if (!workflow) {
          console.error(
            "Cannot record workflow failure: workflow not found",
            error,
          );
          return;
        }
        const identity = {
          executionId,
          workflowId,
          inngestEventId: original.id!,
        };
        await saveWorkflowExecution({
          ...identity,
          status: "RUNNING",
          output: original.data.initialContext || {},
        });
        await saveWorkflowExecution({
          ...identity,
          status: "FAILED",
          error: error.message,
          errorStack: error.stack,
        });
      });
    },
  },
  async ({ event, step }) => {
    const workflowId: string = event.data.workflowId;
    const userId: string = event.data.userId;
    const executionId: string = event.data.executionId;

    if (!workflowId || !userId) {
      throw new NonRetriableError("Missing workflowId or userId in event data");
    }

    if (!executionId) {
      throw new NonRetriableError("Missing executionId in event data");
    }

    await step.run("start-workflow-execution", async () => {
      const workflow = await db.workflow.findUnique({
        where: { id: workflowId, userId },
        select: { id: true },
      });
      if (!workflow) {
        throw new NonRetriableError(`Workflow with ID ${workflowId} not found`);
      }
      await saveWorkflowExecution({
        executionId,
        workflowId,
        inngestEventId: event.id,
        status: "RUNNING",
        output: event.data.initialContext || {},
      });
    });

    const sortedNodes = await step.run("prepare-workflows", async () => {
      const workflow = await db.workflow.findUnique({
        where: { id: workflowId, userId: userId },
        include: {
          nodes: true,
          connections: true,
        },
      });

      if (!workflow) {
        throw new NonRetriableError(`Workflow with ID ${workflowId} not found`);
      }

      return topologicalSort(workflow.nodes, workflow.connections);
    });

    let context: WorkflowContext = event.data.initialContext || {};
    const channel = workflowChannel({ workflowId });

    for (const node of sortedNodes) {
      await step.realtime.publish(
        `node-${node.id}-loading`,
        channel.nodeStatus,
        {
          nodeId: node.id,
          executionId,
          status: "loading",
        },
      );
      try {
        const executor = getExecutor(node.type);
        context = await executor({
          data: node.data as Record<string, any>,
          nodeId: node.id,
          credentialId: node.credentialId,
          context,
          userId,
          workflowId,
          step,
        });
      } catch (error: Error | any) {
        try {
          await step.realtime.publish(
            `node-${node.id}-error`,
            channel.nodeStatus,
            {
              nodeId: node.id,
              executionId,
              status: "error",
            },
          );
        } catch (publishError) {
          console.error("Failed to publish node error status", publishError);
        }
        throw error;
      }

      await step.run(`save-node-${node.id}-output`, async () => {
        const result = await db.execution.updateMany({
          where: {
            executionId,
            workflowId,
            inngestEventId: event.id,
            status: "RUNNING",
          },
          data: { output: JSON.parse(JSON.stringify(context)) },
        });
        if (result.count !== 1)
          throw new NonRetriableError(
            "Execution record missing or no longer running",
          );
      });

      await step.realtime.publish(
        `node-${node.id}-success`,
        channel.nodeStatus,
        {
          nodeId: node.id,
          executionId,
          status: "success",
        },
      );
    }

    await step.run("complete-workflow-execution", () =>
      saveWorkflowExecution({
        executionId,
        workflowId,
        inngestEventId: event.id,
        status: "SUCCESS",
        output: context,
      }),
    );

    return {
      workflowId,
      userId,
      executionId,
      result: context,
    };
  },
);
