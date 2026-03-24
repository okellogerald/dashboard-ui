"use client";

import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { Button } from "@/components/ui/button";
import { formatCompactName } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const PAGE_TITLES: Record<string, string> = {
  "/wallets": "Wallets",
  "/wallets/balances": "Wallets",
  "/wallets/transactions": "Wallets",
};

export function AppTopbar({
  isSidebarCollapsed,
  onToggleSidebar,
}: {
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const sessionQuery = AuthQueries.useFetchSession();
  const logoutAction = AuthQueries.useLogout();

  const user = sessionQuery.data;
  const title = PAGE_TITLES[pathname] ?? "Dashboard";
  const compactName = formatCompactName(user?.getDisplayName() ?? "User");

  async function handleSignOut() {
    try {
      await logoutAction.mutateAsync();
      router.replace("/login");
      router.refresh();
    } catch {}
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:backdrop-blur">
      <div className="flex h-14 items-center gap-4 px-4 sm:px-6">
        <Button
          aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:inline-flex"
          onClick={onToggleSidebar}
          size="icon-sm"
          title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          variant="outline"
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <PanelLeftClose className="size-4" />
          )}
        </Button>

        <h1 className="text-sm font-semibold text-foreground">{title}</h1>

        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            {compactName || "User"}
          </span>
          <Button
            disabled={logoutAction.isPending}
            onClick={() => {
              void handleSignOut();
            }}
            size="sm"
            variant="ghost"
          >
            <LogOut
              className={cn("size-4", logoutAction.isPending && "animate-pulse")}
            />
            Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
