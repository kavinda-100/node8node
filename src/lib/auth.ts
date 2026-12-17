import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db as prisma } from "./prisma";
import { polar, checkout, portal } from "@polar-sh/better-auth";
import { createPolarCore } from "@polar-sh/sdk/2026-10";

export const polarClient = createPolarCore({
  accessToken: process.env.POLAR_ACCESS_TOKEN!,
  environment: process.env.NODE_ENV == "production" ? "production" : "sandbox",
});

export const auth = betterAuth({
  trustedOrigins: [
    process.env.BETTER_AUTH_URL!,
    ...(process.env.NGROK_DOMAIN
      ? [`https://${process.env.NGROK_DOMAIN}`]
      : []),
  ],
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
  },
  plugins: [
    polar({
      client: polarClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          products: [
            {
              productId: "199ce282-aef0-4617-a85e-5ce68e02af21", // ID of Product from Polar Dashboard
              slug: "pro", // Custom slug used in the checkout URL, e.g. /checkout/pro
            },
          ],
          successUrl: "/workflows", // Redirect after successful checkout
          authenticatedUsersOnly: true,
        }),
        portal(),
        // - use `webhooks` to listen for events from Polar.
        // - Now BetterAuth server will listen for events from Polar and trigger the appropriate handlers.
        // - Use Webhooks plugin if custom logic is needed when a customer or order changes, e.g. to update your database or send an email.
        // webhooks({
        //   secret: process.env.POLAR_WEBHOOK_SECRET!,
        //   // Triggered when anything regarding a customer changes
        //   onCustomerStateChanged: async (payload) => {},
        //   // Triggered when an order was paid (purchase, subscription renewal, etc.)
        //   onOrderPaid: async (payload) => {},
        //   // ... Over 40 granular webhook handlers
        //   // Called for every event
        //   onPayload: async (payload) => {},
        // }),
      ],
    }),
  ],
});
