"use client";

import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

/**
 * Hook to fetch the current customer's subscription state from Polar.
 * @returns The customer state data and related query information.
 */
export function usePolarSubscription() {
  return useQuery({
    queryKey: ["polar-subscription"],
    queryFn: async () => {
      const { data } = await authClient.customer.state();
      return data;
    },
  });
}

/**
 * Hook to check if the user has an active subscription.
 * @returns An object with the active subscription status and related data.
 */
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
