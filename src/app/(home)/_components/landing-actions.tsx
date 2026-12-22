"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { authClient } from "@/lib/auth-client";
import React from "react";

export function HeaderActions() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <div className="header-actions">
      <ModeToggle />
      {!session && !isPending && (
        <Link className="sign-in" href="/sign-in">
          Sign in
        </Link>
      )}
      <Link className="small-cta" href={session ? "/workflows" : "/sign-up"}>
        {session ? "Dashboard" : "Get started"} <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}

export function PrimaryLink({
  children = "Start building",
}: {
  children?: React.ReactNode;
}) {
  const { data: session } = authClient.useSession();

  return (
    <Link className="primary-cta" href={session ? "/workflows" : "/sign-up"}>
      {session ? "Go to dashboard" : children}
      <ArrowRight size={17} />
    </Link>
  );
}
