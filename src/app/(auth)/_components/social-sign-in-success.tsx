"use client";

import { useEffect } from "react";
import { toast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";

export function SocialSignInSuccess() {
  const { data: session } = authClient.useSession();

  useEffect(() => {
    if (!session) return;

    const url = new URL(window.location.href);
    if (url.searchParams.get("socialSignIn") !== "success") return;

    url.searchParams.delete("socialSignIn");
    window.history.replaceState(window.history.state, "", url);
    toast.add({ type: "success", title: "Signed in successfully" });
  }, [session]);

  return null;
}
