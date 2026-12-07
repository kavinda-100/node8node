import Link from "next/link";
import {Workflow} from "lucide-react";
import React from "react";

export default function AuthLayout({children}: { children: React.ReactNode }) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4 py-12">
            <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
                <Workflow className="size-5" aria-hidden="true"/>
                Node8Node
            </Link>
            <div className="w-full max-w-md">{children}</div>
        </main>
    );
}
