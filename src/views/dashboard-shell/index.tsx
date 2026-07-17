"use client";

import * as React from "react";

import { FlowsHost } from "@/flows";
import { UserPreferences } from "@/shared/lib/user-preferences";
import { cn } from "@/shared/lib/utils";
import { AppSidebar } from "./components/app-sidebar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);

  React.useEffect(() => {
    setIsSidebarCollapsed(UserPreferences.getSidebarCollapsed());
  }, []);

  React.useEffect(() => {
    UserPreferences.setSidebarCollapsed(isSidebarCollapsed);
  }, [isSidebarCollapsed]);

  return (
    <div className="min-h-screen bg-background shadow-lg [--dashboard-content-gutter:1rem] [--dashboard-header-content-top:1.25rem] [--dashboard-header-height:5rem] dark:shadow-none">
      <div
        className={cn(
          "mx-auto flex min-h-screen max-w-[1680px] flex-col lg:grid",
          isSidebarCollapsed
            ? "lg:grid-cols-[5.5rem_minmax(0,1fr)]"
            : "lg:grid-cols-[15.5rem_minmax(0,1fr)]",
        )}
      >
        <AppSidebar
          collapsed={isSidebarCollapsed}
          onToggleCollapsed={() => {
            setIsSidebarCollapsed((current) => !current);
          }}
        />
        <div className="flex min-h-screen min-w-0 flex-col bg-background">
          <main className="flex min-h-0 flex-1 flex-col">{children}</main>
        </div>
      </div>
      <FlowsHost />
    </div>
  );
}
