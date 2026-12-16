import { inngest } from "@/inngest/client";
import { NonRetriableError } from "inngest";
import { db } from "@/lib/prisma";
import { topologicalSort } from "@/inngest/utils";
import { getExecutor } from "@/inngest/executors/executor-registry";
import { WorkflowContext } from "@/inngest/types";
import { workflowChannel } from "@/inngest/channels/workflow-channel";

export const EXECUTE_WORKFLOW_EVENT_ID = "app/workflow.execute";

export const executeWorkflow = inngest.createFunction(
  {
    id: "execute-workflow",
    triggers: { event: EXECUTE_WORKFLOW_EVENT_ID },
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

    const sortedNodes = await step.run("prepare-workflows", async () => {
      let workflow;
      try {
        workflow = await db.workflow.findUnique({
          where: { id: workflowId, userId: userId },
          include: {
            nodes: true,
            connections: true,
          },
        });
      } catch (error) {
        throw new NonRetriableError(
          `Error occurred while preparing workflows: ${JSON.stringify(error)}`,
        );
      }

      if (!workflow) {
        throw new NonRetriableError(`Workflow with ID ${workflowId} not found`);
      }

      return topologicalSort(workflow.nodes, workflow.connections);
    });

    let context: WorkflowContext = event.data.initialContext || {};
    // const executionId = event.data.executionId || event.id;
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
          context,
          userId,
          workflowId,
          step,
        });
      } catch (error) {
        await step.realtime.publish(
          `node-${node.id}-error`,
          channel.nodeStatus,
          {
            nodeId: node.id,
            executionId,
            status: "error",
          },
        );
        throw error;
      }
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

    return {
      workflowId,
      userId,
      result: context,
    };
  },
);
