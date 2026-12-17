import { createAuthClient } from "better-auth/react";
import { polarClient } from "@polar-sh/better-auth/client";
import { organizationClient } from "better-auth/client/plugins";

// All Polar plugins, etc. should be attached to BetterAuth server
export const authClient = createAuthClient({
  baseUrl: process.env.BETTER_AUTH_URL!,
  plugins: [organizationClient(), polarClient()],
});
