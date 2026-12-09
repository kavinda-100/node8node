import React from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <>
      <header className="flex h-14 shrink-0 items-center border-b px-4">
        <SidebarTrigger />
      </header>
      <main className={"flex-1 p-4"}>{children}</main>
    </>
  );
};
export default Layout;
