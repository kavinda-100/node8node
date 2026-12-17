import { PAGINATION } from "@/configs/constants";
import { CredentialProvider, CredentialType } from "@/generated/prisma/enums";
import { decryptCredential, encryptCredential } from "@/lib/credential-crypto";
import { db } from "@/lib/prisma";
import {
  createTRPCRouter,
  premiumProcedure,
  protectedProcedure,
} from "@/trpc/init";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

const credentialId = z.string().min(1);

export const credentialRouter = createTRPCRouter({
  create: premiumProcedure
    .input(
      z.object({
        name: z.string().min(1),
        value: z.string().min(1),
        type: z.enum(CredentialType),
        provider: z.enum(CredentialProvider).nullable().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const credential = await db.credential.create({
          data: {
            ...input,
            value: encryptCredential(input.value),
            userId: ctx.auth.user.id,
          },
        });
        const { value: _value, ...metadata } = credential;
        void _value;
        return {
          success: true,
          message: "Credential created successfully",
          credential: metadata,
        };
      } catch (error) {
        console.error("Failed to create credential", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to create credential",
        });
      }
    }),
  update: premiumProcedure
    .input(
      z.object({
        credentialId,
        name: z.string().min(1).optional(),
        value: z.string().min(1).optional(),
        type: z.enum(CredentialType).optional(),
        provider: z.enum(CredentialProvider).nullable().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const credential = await db.credential.update({
          where: { id: input.credentialId, userId: ctx.auth.user.id },
          data: {
            name: input.name,
            type: input.type,
            provider: input.provider,
            value:
              input.value === undefined
                ? undefined
                : encryptCredential(input.value),
          },
        });
        const { value: _value, ...metadata } = credential;
        void _value;
        return {
          success: true,
          message: "Credential updated successfully",
          credential: metadata,
        };
      } catch (error) {
        console.error("Failed to update credential", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update credential",
        });
      }
    }),
  remove: premiumProcedure
    .input(z.object({ credentialId }))
    .mutation(async ({ ctx, input }) => {
      try {
        const credential = await db.credential.delete({
          where: { id: input.credentialId, userId: ctx.auth.user.id },
        });
        const { value: _value, ...metadata } = credential;
        void _value;
        return {
          success: true,
          message: "Credential deleted successfully",
          credential: metadata,
        };
      } catch (error) {
        console.error("Failed to delete credential", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to delete credential",
        });
      }
    }),
  getOne: protectedProcedure
    .input(z.object({ credentialId }))
    .query(async ({ ctx, input }) => {
      let credential;
      try {
        credential = await db.credential.findUnique({
          where: { id: input.credentialId, userId: ctx.auth.user.id },
          include: {
            nodes: {
              where: { workflow: { userId: ctx.auth.user.id } },
              select: {
                id: true,
                name: true,
                type: true,
                workflow: { select: { id: true, name: true } },
              },
              orderBy: { createdAt: "desc" },
            },
          },
        });
        if (credential) credential.value = decryptCredential(credential.value);
      } catch (error) {
        console.error("Failed to retrieve credential", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to retrieve credential",
        });
      }
      if (!credential)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Credential not found",
        });
      return {
        success: true,
        message: "Credential retrieved successfully",
        credential,
      };
    }),
  listForProvider: protectedProcedure
    .input(z.object({ provider: z.enum(CredentialProvider) }))
    .query(({ ctx, input }) =>
      db.credential.findMany({
        where: {
          userId: ctx.auth.user.id,
          type: CredentialType.API_KEY,
          provider: input.provider,
        },
        select: { id: true, name: true },
        orderBy: [{ name: "asc" }, { id: "asc" }],
      }),
    ),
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
        search: z.string().default("").optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      try {
        const where = {
          userId: ctx.auth.user.id,
          name: { contains: input.search, mode: "insensitive" as const },
        };
        const [records, totalCount] = await Promise.all([
          db.credential.findMany({
            where,
            orderBy: { updatedAt: "desc" },
            take: input.limit,
            skip: (input.page - 1) * input.limit,
          }),
          db.credential.count({ where }),
        ]);
        const credentials = records.map((credential) => ({
          ...credential,
          value: decryptCredential(credential.value),
        }));
        const totalPages = Math.ceil(totalCount / input.limit);
        return {
          success: true,
          message: "Credentials retrieved successfully",
          credentials,
          totalCount,
          totalPages,
          currentPage: input.page,
          hasNextPage: input.page < totalPages,
          hasPreviousPage: input.page > 1,
        };
      } catch (error) {
        console.error("Failed to retrieve credentials", error);
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to retrieve credentials",
        });
      }
    }),
});
