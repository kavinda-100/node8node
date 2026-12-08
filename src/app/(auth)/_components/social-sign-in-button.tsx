"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import Image from "next/image";

export function SocialSignInButton({
  provider,
  label,
}: {
  provider: "google" | "github";
  label: string;
}) {
  const [pending, setPending] = useState(false);
  async function signIn() {
    try {
      await authClient.signIn.social(
        {
          provider,
          callbackURL: "/?socialSignIn=success",
          errorCallbackURL: "/auth-error",
        },
        {
          onRequest: () => setPending(true),
          onError: () => {
            setPending(false);
            toast.add({
              type: "error",
              title: "Sign in failed",
              description: `Unable to sign in with ${label}. Please try again.`,
            });
          },
        },
      );
    } catch {
      setPending(false);
      toast.add({
        type: "error",
        title: "Sign in failed",
        description: `Unable to sign in with ${label}. Please try again.`,
      });
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={pending}
        onClick={signIn}
      >
        <Image
          src={`/${provider}.svg`}
          alt={`Sign in with ${label}`}
          width={19}
          height={19}
          className="mr-2"
        />
        {pending && <Spinner data-icon="inline-start" />}
        {pending ? "Connecting..." : label}
      </Button>
    </div>
  );
}
