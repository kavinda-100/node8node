import { inferInput } from "@trpc/tanstack-react-query";
import { prefetch, trpc } from "@/trpc/server";

type Input = inferInput<typeof trpc.credentials.getOne>;

export function prefetchOneCredential(input: Input) {
  return prefetch(trpc.credentials.getOne.queryOptions(input));
}
