"use client";

import * as React from "react";

import { AppSidebar } from "@/app/(dashboard)/_components/app-sidebar";
import { AppTopbar } from "@/app/(dashboard)/_components/app-topbar";
import { FlowOutlet } from "@/flows";
import { WalletSelectionProvider } from "@/app/(dashboard)/wallets/_components/use-wallet-selection";
import { UserPreferences } from "@/shared/lib/user-preferences";
import { cn } from "@/shared/lib/utils";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = React.useState(false);

  React.useEffect(() => {
    setIsSidebarCollapsed(UserPreferences.getSidebarCollapsed());
  }, []);

  React.useEffect(() => {
    UserPreferences.setSidebarCollapsed(isSidebarCollapsed);
  }, [isSidebarCollapsed]);

  return (
    <div className="min-h-screen bg-white shadow-lg">
      <div
        className={cn(
          "mx-auto flex min-h-screen max-w-[1680px] flex-col lg:grid",
          isSidebarCollapsed
            ? "lg:grid-cols-[5.5rem_minmax(0,1fr)]"
            : "lg:grid-cols-[15.5rem_minmax(0,1fr)]",
        )}
      >
        <WalletSelectionProvider>
          <AppSidebar
            collapsed={isSidebarCollapsed}
            onToggleCollapsed={() => {
              setIsSidebarCollapsed((current) => !current);
            }}
          />
          <div className="flex min-h-screen min-w-0 flex-col">
            <AppTopbar />
            <main className="flex min-h-0 flex-1 flex-col">
              {children}
            </main>
          </div>
        </WalletSelectionProvider>
      </div>
      <FlowOutlet />
    </div>
  );
}
