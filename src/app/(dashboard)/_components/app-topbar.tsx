"use client";

import {
  ChevronDown,
  KeyRound,
  LoaderCircle,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { Button } from "@/shared/components/ui/button";
import { buttonVariants } from "@/shared/components/ui/button-variants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { formatCompactName } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";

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
  const displayName = user?.getDisplayName() ?? "User";
  const compactName = formatCompactName(displayName) || displayName;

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
              aria-label="Account menu"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "max-w-48 gap-2 px-2",
              )}
              disabled={logoutAction.isPending}
            >
              <span className="hidden max-w-28 truncate sm:inline">
                {compactName}
              </span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="space-y-0.5 px-2 py-1.5">
                  <p className="truncate text-sm font-medium text-foreground">
                    {displayName}
                  </p>
                  {user?.email ? (
                    <p className="truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </p>
                  ) : null}
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/reset-password")}>
                <KeyRound className="size-4" />
                Change Password
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={logoutAction.isPending}
                onClick={() => {
                  void handleSignOut();
                }}
              >
                {logoutAction.isPending ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <LogOut className="size-4" />
                )}
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
