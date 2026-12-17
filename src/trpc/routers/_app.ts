import { createTRPCRouter } from "../init";
import { workflowRouter } from "@/trpc/routers/workflow-router";
import { credentialRouter } from "@/trpc/routers/credential-router";

export const appRouter = createTRPCRouter({
  workflows: workflowRouter,
  credentials: credentialRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;
