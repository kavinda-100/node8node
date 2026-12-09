"use client";

import LogOutButton from "@/components/auth/log-out-button";
import { SocialSignInSuccess } from "@/app/(auth)/_components/social-sign-in-success";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useTRPC } from "@/trpc/client";
import Link from "next/link";

export default function Home() {
  const trpc = useTRPC();
  const helloMutation = useMutation(trpc.hello.mutationOptions());
  return (
    <section className="text-2xl font-bold text-red-400">
      <SocialSignInSuccess />
      <LogOutButton />
      <Button
        onClick={() => helloMutation.mutate()}
        disabled={helloMutation.isPending}
      >
        {helloMutation.isPending ? "Loading..." : "Send Inngest Event"}
      </Button>
      <Link href={"/workflows"} className="text-blue-500 underline">
        Go to Dashboard
      </Link>
    </section>
  );
}
