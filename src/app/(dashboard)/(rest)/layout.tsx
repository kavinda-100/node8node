import React from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/mode-toggle";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <>
      <header className="flex min-h-18 h-auto shrink-0 items-center justify-between border-b px-4">
        <SidebarTrigger />
        <ModeToggle />
      </header>
      <main className={"flex-1"}>{children}</main>
    </>
  );
};
export default Layout;
