import { createTRPCRouter, protectedProcedure } from "../init";
import { inngest } from "@/inngest/client";

export const appRouter = createTRPCRouter({
  hello: protectedProcedure.mutation(async ({ ctx }) => {
    await inngest.send({
      name: "app/task.created",
      data: { userId: ctx.auth.user.id },
    });

    return {
      greeting: `hello ${ctx.auth.user.name}`,
    };
  }),
});

// export type definition of API
export type AppRouter = typeof appRouter;
