import { inferInput } from "@trpc/tanstack-react-query";
import { prefetch, trpc } from "@/trpc/server";

type Input = inferInput<typeof trpc.workflows.getOne>;

export function prefetchOneWorkflow(input: Input) {
  return prefetch(trpc.workflows.getOne.queryOptions(input));
}
