import {
  createTRPCRouter,
  premiumProcedure,
  protectedProcedure,
} from "@/trpc/init";
import { db } from "@/lib/prisma";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

export const workflowRouter = createTRPCRouter({
  create: premiumProcedure.mutation(async ({ ctx }) => {
    try {
      // Create a new workflows with default values
      // no need to pass any input, just create a new workflows for the user
      const workflow = await db.workflow.create({
        data: {
          name: "New Workflow",
          description: "New Workflow Description",
          userId: ctx.auth.user.id,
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

      return {
        success: true,
        message: "Workflow retrieved successfully",
        workflow,
      };
    }),
  getMany: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(10),
        page: z.number().min(1).max(100).default(1),
      }),
    )
    .query(async ({ ctx, input }) => {
      let workflows;

      try {
        workflows = await db.workflow.findMany({
          where: {
            userId: ctx.auth.user.id,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: input.limit,
          skip: (input.page - 1) * input.limit,
        });
      } catch (error) {
        console.error({ message: "Failed to retrieve workflows", error });
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to retrieve workflows",
        });
      }

      return {
        success: true,
        message: "Workflows retrieved successfully",
        workflows,
      };
    }),
});
