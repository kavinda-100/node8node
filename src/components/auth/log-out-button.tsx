"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";
import { LogOutIcon } from "lucide-react";
import { SidebarMenuButton } from "@/components/ui/sidebar";

const LogOutButton = ({ sidebar = false }: { sidebar?: boolean }) => {
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function handleSignOut() {
    try {
      setPending(true);
      const result = await authClient.signOut();
      if (result.error) {
        toast.add({
          type: "error",
          description:
            result.error.message || "Could not sign out. Please try again.",
        });
        return;
      }
      router.push("/sign-in");
    } catch {
      toast.add({
        type: "error",
        description: "Could not sign out. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  if (sidebar) {
    return (
      <SidebarMenuButton
        type="button"
        onClick={handleSignOut}
        disabled={pending}
        tooltip="Sign out"
        className="h-10 gap-3 px-3 cursor-pointer"
      >
        <LogOutIcon aria-hidden="true" />
        <span>{pending ? "Signing out..." : "Sign out"}</span>
      </SidebarMenuButton>
    );
  }

  return (
    <Button onClick={handleSignOut} disabled={pending} variant="ghost">
      {pending ? "Signing out..." : "Log Out"}
    </Button>
  );
};
export default LogOutButton;
