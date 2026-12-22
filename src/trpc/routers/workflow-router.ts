import {
  createTRPCRouter,
  premiumProcedure,
  protectedProcedure,
} from "@/trpc/init";
import { db } from "@/lib/prisma";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { faker } from "@faker-js/faker";
import { PAGINATION } from "@/configs/constants";
import {
  CredentialProvider,
  CredentialType,
  NodeType,
} from "@/generated/prisma/enums";
import { Node, Edge } from "@xyflow/react";
import { sendWorkflowExecution } from "@/inngest/utils";
import { firstWorkflowTrigger } from "@/lib/workflow-trigger";

export const workflowRouter = createTRPCRouter({
  execute: premiumProcedure
    .input(
      z.object({
        workflowId: z.string().min(1),
        executionId: z.uuid(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      let workflow;

      try {
        workflow = await db.workflow.findUnique({
          where: {
            id: input.workflowId,
            userId: ctx.auth.user.id,
          },
        });
      } catch (error) {
        console.error({ message: "Failed to execute workflow", error });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to execute workflow",
        });
      }

      if (!workflow) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Workflow not found",
        });
      }

      // inngest trigger
      await sendWorkflowExecution({
        workflowId: input.workflowId,
        userId: ctx.auth.user.id,
        executionId: input.executionId,
      });

      return {
        success: true,
        message: "Workflow execution started successfully",
        workflow,
      };
    }),
  create: premiumProcedure.mutation(async ({ ctx }) => {
    try {
      // Create a new workflows with default values
      // no need to pass any input, just create a new workflows for the user
      const workflow = await db.workflow.create({
        data: {
          name: `New Workflow ${faker.lorem.slug({ min: 1, max: 2 })}`,
          description: faker.lorem.words({ min: 4, max: 5 }),
          userId: ctx.auth.user.id,
          nodes: {
            create: {
              name: NodeType.INITIAL,
              type: NodeType.INITIAL,
              position: { x: 0, y: 0 },
              data: {},
            },
          },
        },
      });

      return {
        success: true,
        message: "Workflow created successfully",
        workflow,
      };
    } catch (error) {
      console.error({ message: "Failed to create workflows", error });
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to create workflows",
      });
    }
  }),
  remove: premiumProcedure
    .input(
      z.object({
        workflowId: z.string().min(1),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const workflow = await db.workflow.delete({
          where: {
            id: input.workflowId,
            userId: ctx.auth.user.id,
          },
        });

        return {
          success: true,
          message: "Workflow deleted successfully",
          workflow,
        };
      } catch (error) {
        console.error({ message: "Failed to delete workflows", error });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete workflows",
        });
      }
    }),
  update: premiumProcedure
    .input(
      z.object({
        workflowId: z.string().min(1),
        name: z.string().min(1).max(100).optional(),
        description: z.string().max(500).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const workflow = await db.workflow.update({
          where: {
            id: input.workflowId,
            userId: ctx.auth.user.id,
          },
          data: {
            name: input.name,
            description: input.description,
          },
        });

        return {
          success: true,
          message: "Workflow updated successfully",
          workflow,
        };
      } catch (error) {
        console.error({ message: "Failed to update workflows", error });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update workflows",
        });
      }
    }),
  updateCanvas: premiumProcedure
    .input(
      z.object({
        workflowId: z.string().min(1),
        nodes: z.array(
          z.object({
            id: z.string(),
            type: z.string().nullish(),
            position: z.object({ x: z.number(), y: z.number() }),
            data: z.record(z.string(), z.any()).optional(),
          }),
        ),
        edges: z.array(
          z.object({
            source: z.string(),
            target: z.string(),
            sourceHandle: z.string().nullish(),
            targetHandle: z.string().nullish(),
          }),
        ),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      let workflowExists;

      try {
        workflowExists = await db.workflow.findUnique({
          where: {
            id: input.workflowId,
            userId: ctx.auth.user.id,
          },
        });
      } catch (error) {
        console.error({ message: "Failed to update workflow canvas", error });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update workflow canvas",
        });
      }

      if (!workflowExists) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Workflow not found",
        });
      }

      try {
        return await db.$transaction(async (tx) => {
          const providers: Partial<Record<string, CredentialProvider>> = {
            [NodeType.GEMINI]: CredentialProvider.GEMINI,
            [NodeType.OPENAI]: CredentialProvider.OPENAI,
            [NodeType.ANTHROPIC]: CredentialProvider.ANTHROPIC,
            [NodeType.TELEGRAM]: CredentialProvider.TELEGRAM,
          };
          for (const node of input.nodes) {
            const provider = providers[node.type ?? ""];
            const credentialId = node.data?.credentialId;
            if (!provider || credentialId == null || credentialId === "")
              continue;
            if (typeof credentialId !== "string") {
              throw new TRPCError({
                code: "BAD_REQUEST",
                message: "Invalid credential selection",
              });
            }
            const credential = await tx.credential.findFirst({
              where: {
                id: credentialId,
                userId: ctx.auth.user.id,
                type: CredentialType.API_KEY,
                provider,
              },
              select: { id: true },
            });
            if (!credential)
              throw new TRPCError({
                code: "BAD_REQUEST",
                message: "Selected credential is unavailable or incompatible",
              });
          }
          // Delete existing nodes and connections (cascade deletes connections)
          await tx.node.deleteMany({
            where: { workflowId: input.workflowId },
          });

          // Create nodes
          await tx.node.createMany({
            data: input.nodes.map((node) => {
              const { credentialId, ...nodeData } = node.data || {};
              const provider = providers[node.type ?? ""];
              return {
                id: node.id,
                workflowId: input.workflowId,
                name: node.type || "unknown",
                type: node.type as NodeType,
                position: node.position,
                data: provider ? nodeData : node.data || {},
                credentialId:
                  provider && typeof credentialId === "string" && credentialId
                    ? credentialId
                    : null,
              };
            }),
          });

          // Create connections
          await tx.connection.createMany({
            data: input.edges.map((edge) => ({
              workflowId: input.workflowId,
              fromNodeId: edge.source,
              toNodeId: edge.target,
              fromOutput: edge.sourceHandle || "main",
              toInput: edge.targetHandle || "main",
            })),
          });

          // Update workflow's updateAt timestamp
          await tx.workflow.update({
            where: { id: input.workflowId },
            data: { updatedAt: new Date() },
          });

          return workflowExists;
        });
      } catch (error) {
        if (error instanceof TRPCError) throw error;
        console.error({ message: "Failed to update workflow canvas", error });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update workflow canvas",
        });
      }
    }),
  getOne: protectedProcedure
    .input(
      z.object({
        workflowId: z.string().min(1),
      }),
    )
    .query(async ({ ctx, input }) => {
      let workflow;

      try {
        workflow = await db.workflow.findUnique({
          where: {
            id: input.workflowId,
            userId: ctx.auth.user.id,
          },
          include: {
            nodes: true,
            connections: true,
          },
        });
      } catch (error) {
        console.error({ message: "Failed to retrieve workflows", error });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to retrieve workflows",
        });
      }

      if (!workflow) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Workflow not found",
        });
      }

      // Convert the nodes to the format expected by React Flow
      const nodes: Node[] = workflow.nodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position as { x: number; y: number },
        data: {
          ...((node.data as Record<string, unknown>) || {}),
          ...(node.type === NodeType.GEMINI ||
          node.type === NodeType.OPENAI ||
          node.type === NodeType.ANTHROPIC ||
          node.type === NodeType.TELEGRAM
            ? { credentialId: node.credentialId ?? "" }
            : {}),
        },
      }));
      // Convert the connections to the format expected by React Flow
      const edges: Edge[] = workflow.connections.map((connection) => ({
        id: connection.id,
        source: connection.fromNodeId,
        target: connection.toNodeId,
        sourceHandle: connection.fromOutput,
        targetHandle: connection.toInput,
      }));

      const workflowWithNodesAndEdges = {
        workflow,
        nodes,
        edges,
      };
      return {
        success: true,
        message: "Workflow retrieved successfully",
        data: workflowWithNodesAndEdges,
      };
    }),
  getMany: protectedProcedure
    .input(
      z.object({
        limit: z
          .number()
          .min(1)
          .max(PAGINATION.MAX_LIMIT)
          .default(PAGINATION.DEFAULT_LIMIT),
        page: z
          .number()
          .min(1)
          .max(PAGINATION.MAX_PAGE_NUMBER)
          .default(PAGINATION.DEFAULT_PAGE_NUMBER),
        search: z.string().default("").optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      let workflows;
      let totalCount;

      try {
        [workflows, totalCount] = await Promise.all([
          db.workflow.findMany({
            where: {
              userId: ctx.auth.user.id,
              name: {
                contains: input.search,
                mode: "insensitive",
              },
            },
            include: { nodes: firstWorkflowTrigger },
            orderBy: {
              updatedAt: "desc",
            },
            take: input.limit,
            skip: (input.page - 1) * input.limit,
          }),
          db.workflow.count({
            where: {
              userId: ctx.auth.user.id,
              name: {
                contains: input.search,
                mode: "insensitive",
              },
            },
          }),
        ]);
      } catch (error) {
        console.error({ message: "Failed to retrieve workflows", error });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to retrieve workflows",
        });
      }

      const totalPages = Math.ceil(totalCount / input.limit);
      const currentPage = input.page;
      const hasNextPage = currentPage < totalPages;
      const hasPreviousPage = currentPage > 1;

      return {
        success: true,
        message: "Workflows retrieved successfully",
        workflows,
        totalCount,
        totalPages,
        currentPage,
        hasNextPage,
        hasPreviousPage,
      };
    }),
});
