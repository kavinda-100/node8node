import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import { z } from "zod";
import { db } from "@/lib/prisma";
import { TRPCError } from "@trpc/server";
import { PAGINATION } from "@/configs/constants";
import { firstWorkflowTrigger } from "@/lib/workflow-trigger";

export const executionRouter = createTRPCRouter({
  getOne: protectedProcedure
    .input(
      z.object({
        id: z.string().min(1, "Execution ID is required"),
      }),
    )
    .query(async ({ ctx, input }) => {
      let execution;
      try {
        execution = await db.execution.findUnique({
          where: {
            id: input.id, // Database row ID, not the execution correlation ID.
            workflow: {
              userId: ctx.auth.user.id,
            },
          },
          include: {
            workflow: {
              select: {
                id: true,
                name: true,
                description: true,
              },
            },
          },
        });
      } catch (error) {
        console.error("Error fetching execution:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "An error occurred while fetching the execution.",
        });
      }

      if (!execution) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Execution not found.",
        });
      }
      return execution;
    }),
  getMany: protectedProcedure
    .input(
      z.object({
        limit: z
          .number()
          .int()
          .min(1)
          .max(PAGINATION.MAX_LIMIT)
          .default(PAGINATION.DEFAULT_LIMIT),
        page: z
          .number()
          .int()
          .min(1)
          .max(PAGINATION.MAX_PAGE_NUMBER)
          .default(PAGINATION.DEFAULT_PAGE_NUMBER),
      }),
    )
    .query(async ({ ctx, input }) => {
      try {
        const [executions, totalCount] = await Promise.all([
          db.execution.findMany({
            where: {
              workflow: {
                userId: ctx.auth.user.id,
              },
            },
            include: {
              workflow: {
                select: { id: true, name: true, nodes: firstWorkflowTrigger },
              },
            },
            orderBy: { createdAt: "desc" },
            take: input.limit,
            skip: (input.page - 1) * input.limit,
          }),
          db.execution.count({
            where: {
              workflow: {
                userId: ctx.auth.user.id,
              },
            },
          }),
        ]);

        const totalPages = Math.ceil(totalCount / input.limit);
        return {
          success: true,
          message: "Executions retrieved successfully",
          executions,
          totalCount,
          totalPages,
          currentPage: input.page,
          hasNextPage: input.page < totalPages,
          hasPreviousPage: input.page > 1,
        };
      } catch (error) {
        console.error("Error fetching executions:", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "An error occurred while fetching the executions.",
        });
      }
    }),
});
