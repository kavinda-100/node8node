import React from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";

const AppSidebarSkeleton = () => {
  return (
    <Sidebar collapsible="icon" aria-label="Loading sidebar" aria-busy="true">
      <SidebarHeader className="p-3 group-data-[collapsible=icon]:p-2">
        <div className="flex h-12 items-center gap-3 px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <Skeleton className="size-8 shrink-0" />
          <div className="flex flex-col gap-2 group-data-[collapsible=icon]:hidden">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent className="px-3 py-4 group-data-[collapsible=icon]:px-2">
        <Skeleton className="my-2 h-3 w-20 group-data-[collapsible=icon]:hidden" />
        <div className="flex flex-col gap-1">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="flex h-10 items-center gap-3 px-3 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-2"
            >
              <Skeleton className="size-4 shrink-0" />
              <Skeleton className="h-3 w-24 group-data-[collapsible=icon]:hidden" />
            </div>
          ))}
        </div>
      </SidebarContent>
      <SidebarSeparator />
      <SidebarFooter className="gap-1 p-3 group-data-[collapsible=icon]:p-2">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="flex h-10 items-center gap-3 px-3 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-2"
          >
            <Skeleton className="size-4 shrink-0" />
            <Skeleton className="h-3 w-24 group-data-[collapsible=icon]:hidden" />
          </div>
        ))}
      </SidebarFooter>
    </Sidebar>
  );
};
export default AppSidebarSkeleton;
