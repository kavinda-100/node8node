import LogOutButton from "@/components/auth/log-out-button";
import { SocialSignInSuccess } from "@/app/(auth)/_components/social-sign-in-success";

export default function Home() {
  return (
    <section className="text-2xl font-bold text-red-400">
      <SocialSignInSuccess />
      <LogOutButton />
    </section>
  );
}
