"use client";

import { SocialSignInSuccess } from "@/app/(auth)/_components/social-sign-in-success";
import Link from "next/link";

export default function Home() {
  return (
    <section className="text-2xl font-bold text-red-400">
      <SocialSignInSuccess />
      <Link href={"/workflows"} className="text-blue-500 underline">
        Go to Dashboard
      </Link>
    </section>
  );
}
