import { initTRPC, TRPCError } from "@trpc/server";
import { cache } from "react";
import superjson from "superjson";
import { auth, polarClient } from "@/lib/auth";
import { headers } from "next/headers";
import { getStateExternalCustomers } from "@polar-sh/sdk/2026-10/services/customers";

export const createTRPCContext = cache(async () => {
  /**
   * @see: https://trpc.io/docs/server/context
   */
  return {};
});

// Avoid exporting the entire t-object
// since it's not very descriptive.
// For instance, the use of a t variable
// is common in i18n libraries.
const t = initTRPC.create({
  /**
   * @see https://trpc.io/docs/server/data-transformers
   */
  transformer: superjson,
});

// Base router and procedure helpers
export const createTRPCRouter = t.router;
export const createCallerFactory = t.createCallerFactory;

// ---- procedure helpers ----
// - baseProcedure: no auth required
export const baseProcedure = t.procedure;
// - protectedProcedure: auth required
export const protectedProcedure = baseProcedure.use(async ({ ctx, next }) => {
  let session;

  try {
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch (error) {
    console.error("Error occurred while fetching session:", error);
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Internal server error.",
      cause: error,
    });
  }

  if (!session) {
    throw new TRPCError({
      code: "UNAUTHORIZED",
      message: "You must be logged in to access this resource",
    });
  }

  return next({
    ctx: {
      ...ctx,
      auth: session,
    },
  });
});
// - premiumProcedure: auth + active subscription required
export const premiumProcedure = protectedProcedure.use(
  async ({ ctx, next }) => {
    let customerState;

    try {
      customerState = await getStateExternalCustomers(polarClient)(
        ctx.auth.user.id,
      );
    } catch (error) {
      console.error("Error occurred while fetching customer state:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Internal server error.",
        cause: error,
      });
    }

    if (
      !customerState.active_subscriptions ||
      customerState.active_subscriptions.length === 0
    ) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "You must have an active subscription to access this resource",
      });
    }

    return next({
      ctx: {
        ...ctx,
        customerState,
      },
    });
  },
);
