"use client";

import * as React from "react";

import { AppSidebar } from "@/components/app-shell/app-sidebar";
import { AppTopbar } from "@/components/app-shell/app-topbar";
import { FlowOutlet } from "@/lib/flows";
import { cn } from "@/lib/utils";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);

  React.useEffect(() => {
    const storedValue = window.localStorage.getItem("temboplus.sidebar.collapsed");
    setIsSidebarCollapsed(storedValue === "true");
  }, []);

  React.useEffect(() => {
    window.localStorage.setItem(
      "temboplus.sidebar.collapsed",
      String(isSidebarCollapsed),
    );
  }, [isSidebarCollapsed]);

  return (
    <div className="min-h-screen bg-background">
      <div
        className={cn(
          "mx-auto flex min-h-screen max-w-[1680px] flex-col lg:grid",
          isSidebarCollapsed
            ? "lg:grid-cols-[5.5rem_minmax(0,1fr)]"
            : "lg:grid-cols-[17rem_minmax(0,1fr)]",
        )}
      >
        <AppSidebar collapsed={isSidebarCollapsed} />
        <div className="flex min-h-screen min-w-0 flex-col">
          <AppTopbar
            isSidebarCollapsed={isSidebarCollapsed}
            onToggleSidebar={() => {
              setIsSidebarCollapsed((current) => !current);
            }}
          />
          <main className="flex-1 px-4 py-6 sm:px-6">
            {children}
          </main>
        </div>
      </div>
      <FlowOutlet />
    </div>
  );
}
