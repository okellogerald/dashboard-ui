"use client";

import { ChevronDown, LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatCompactName } from "@/lib/formatters";
import { cn } from "@/lib/utils";

const PAGE_TITLES: Record<string, string> = {
  "/wallets": "Wallets",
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
          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "h-9 gap-2 rounded-lg px-3 text-sm font-medium text-foreground shadow-none",
              )}
            >
              <span className="max-w-[9rem] truncate">{compactName || "User"}</span>
              <ChevronDown className="size-4 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem
                disabled={logoutAction.isPending}
                onClick={(event) => {
                  event.preventDefault();
                  void handleSignOut();
                }}
                variant="destructive"
              >
                <LogOut
                  className={cn("size-4", logoutAction.isPending && "animate-pulse")}
                />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
