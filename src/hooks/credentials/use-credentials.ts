"use client";

import { toast } from "@/components/ui/toast";
import { useCredentialsParam } from "@/hooks/credentials/use-credentials-param";
import { useTRPC } from "@/trpc/client";
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";

export function useSuspenseGetManyCredentials() {
  const trpc = useTRPC();
  const [params] = useCredentialsParam();
  const query = useSuspenseQuery(trpc.credentials.getMany.queryOptions(params));
  return { query };
}

export function useSuspenseGetOneCredential(id: string) {
  const trpc = useTRPC();
  return useSuspenseQuery(
    trpc.credentials.getOne.queryOptions({ credentialId: id }),
  );
}

export function useCreateCredential() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  return useMutation(
    trpc.credentials.create.mutationOptions({
      onSuccess: (data) => {
        void queryClient.invalidateQueries({
          queryKey: trpc.credentials.listForProvider.queryKey(),
        });
        void queryClient.invalidateQueries({
          queryKey: trpc.credentials.getMany.queryKey(),
        });
        toast.add({
          type: "success",
          title: `${data.credential.name} created`,
        });
      },
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Failed to create credential",
          description: error.message,
        }),
    }),
  );
}

export function useUpdateCredential() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  return useMutation(
    trpc.credentials.update.mutationOptions({
      onSuccess: (data) => {
        void queryClient.invalidateQueries({
          queryKey: trpc.credentials.listForProvider.queryKey(),
        });
        void queryClient.invalidateQueries({
          queryKey: trpc.credentials.getMany.queryKey(),
        });
        void queryClient.invalidateQueries({
          queryKey: trpc.credentials.getOne.queryKey(),
        });
        toast.add({
          type: "success",
          title: `${data.credential.name} updated`,
        });
      },
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Failed to update credential",
          description: error.message,
        }),
    }),
  );
}

export function useRemoveCredential() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  return useMutation(
    trpc.credentials.remove.mutationOptions({
      onSuccess: (data) => {
        void queryClient.invalidateQueries({
          queryKey: trpc.credentials.listForProvider.queryKey(),
        });
        void queryClient.invalidateQueries({
          queryKey: trpc.credentials.getMany.queryKey(),
        });
        void queryClient.invalidateQueries({
          queryKey: trpc.credentials.getOne.queryKey(),
        });
        toast.add({
          type: "success",
          title: `${data.credential.name} removed`,
        });
      },
      onError: (error) =>
        toast.add({
          type: "error",
          title: "Failed to remove credential",
          description: error.message,
        }),
    }),
  );
}
