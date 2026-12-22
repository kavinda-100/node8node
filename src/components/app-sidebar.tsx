"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import LogOutButton from "@/components/auth/log-out-button";
import {
  KeyRoundIcon,
  WaypointsIcon,
  HistoryIcon,
  SparklesIcon,
  PanelsTopLeftIcon,
  HouseIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth-client";
import { useHasActiveSubscription } from "@/hooks/subscriptions/use-polar-subscription";

const links = [
  { name: "Workflows", href: "/workflows", icon: WaypointsIcon },
  { name: "Executions", href: "/executions", icon: HistoryIcon },
  { name: "Credentials", href: "/credentials", icon: KeyRoundIcon },
];

export default function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const { hasActiveSubscription, isLoading } = useHasActiveSubscription();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-3 group-data-[collapsible=icon]:p-2">
        <div className="flex h-12 items-center gap-3 overflow-hidden px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <div className="flex size-8 shrink-0 items-center justify-center">
            <Image
              src="/logo.svg"
              alt=""
              width={78}
              height={32}
              className="h-auto w-8"
            />
          </div>
          <div className="flex min-w-0 flex-col group-data-[collapsible=icon]:hidden">
            <span className="truncate text-sm font-semibold tracking-tight">
              Node8Node
            </span>
            <span className="truncate text-xs text-muted-foreground">
              Workspace
            </span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup className="px-3 py-4 group-data-[collapsible=icon]:px-2">
          <SidebarGroupLabel className="px-2 text-xs font-medium">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {links.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={
                        <Link
                          href={item.href}
                          onClick={() => setOpenMobile(false)}
                          aria-current={active ? "page" : undefined}
                        />
                      }
                      isActive={active}
                      tooltip={item.name}
                      className="h-10 gap-3 px-3"
                    >
                      <item.icon aria-hidden="true" />
                      <span>{item.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="p-3 group-data-[collapsible=icon]:p-2">
        <SidebarMenu className="gap-1">
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              tooltip="Go To Home"
              className="h-10 gap-3 px-3 cursor-pointer"
              onClick={() => router.push("/")}
            >
              <HouseIcon aria-hidden="true" />
              <span>Home</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          {!isLoading && !hasActiveSubscription && (
            <SidebarMenuItem>
              <SidebarMenuButton
                type="button"
                tooltip="Upgrade to pro"
                className="h-10 gap-3 px-3 cursor-pointer"
                onClick={() =>
                  authClient.checkout({
                    slug: "pro",
                    success_url: "/workflows",
                  })
                }
              >
                <SparklesIcon aria-hidden="true" />
                <span>Upgrade to pro</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              tooltip="Building portal"
              className="h-10 gap-3 px-3 cursor-pointer"
              onClick={() => authClient.customer.portal()}
            >
              <PanelsTopLeftIcon aria-hidden="true" />
              <span>Building portal</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <LogOutButton sidebar />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
