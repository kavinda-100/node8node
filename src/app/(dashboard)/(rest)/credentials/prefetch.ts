import { inferInput } from "@trpc/tanstack-react-query";
import { prefetch, trpc } from "@/trpc/server";

type Input = inferInput<typeof trpc.credentials.getMany>;

export function prefetchCredentials(input: Input) {
  return prefetch(trpc.credentials.getMany.queryOptions(input));
}
