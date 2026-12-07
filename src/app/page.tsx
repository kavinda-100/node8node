import {auth} from "@/lib/auth";


export default function Home() {
  const {} = auth
  return <section className="text-2xl font-bold text-red-400">hi</section>;
}
