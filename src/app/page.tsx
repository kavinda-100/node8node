import { requireAuth } from "@/lib/auth-utils";

export default async function Home() {
  await requireAuth();

  return <section className="text-2xl font-bold text-red-400">hi</section>;
}
