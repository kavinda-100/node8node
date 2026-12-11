"use client";

import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

export function usePolarSubscription() {
  return useQuery({
    queryKey: ["polar-subscription"],
    queryFn: async () => {
      const { data } = await authClient.customer.state();
      return data;
    },
  });
}

export function useHasActiveSubscription() {
  const { data: customerState, ...rest } = usePolarSubscription();

  const hasActiveSubscription =
    customerState?.active_subscriptions &&
    customerState.active_subscriptions.length > 0;

  return {
    hasActiveSubscription,
    subscription: customerState?.active_subscriptions?.[0],
    ...rest,
  };
}
