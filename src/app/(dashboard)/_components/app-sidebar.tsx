"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  ChevronDown,
  KeyRound,
  Landmark,
  LoaderCircle,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  WalletCards,
} from "lucide-react";

import { AuthQueries } from "@/domains/auth/queries";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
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
import { Separator } from "@/shared/components/ui/separator";
import { Flow, useFlow } from "@/flows";
import { formatCompactName, getInitials } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";

const sectionTitleClasses =
  "text-xs font-medium text-muted-foreground/70 tracking-wide";
const navItemClasses = cn(
  buttonVariants({ size: "lg", variant: "secondary" }),
  "w-full justify-start gap-2.5 rounded-[var(--radius)] shadow-none",
);
const disabledNavClasses = cn(
  navItemClasses,
  "cursor-not-allowed bg-transparent text-muted-foreground hover:bg-muted/60 hover:text-muted-foreground",
);

const subNavLinkClasses = cn(
  buttonVariants({ size: "sm", variant: "ghost" }),
  "w-full justify-start gap-2.5 rounded-[calc(var(--radius)+0.1rem)] shadow-none text-muted-foreground",
);
const activeSubNavLinkClasses = cn(
  subNavLinkClasses,
  "bg-primary text-primary-foreground hover:bg-primary/95 hover:text-primary-foreground",
);

/**
 * Renders a single tree-branch connector: a vertical trunk on the left with
 * a smooth curve that flows into the child element. Uses an inline SVG so
 * the curve radius, stroke width and alignment are pixel-perfect.
 *
 *   │
 *   │          ← trunk (continues for non-last items)
 *   ╰───      ← curved branch
 *       Item
 */
function NavTreeItem({
  children,
  last,
}: {
  children: React.ReactNode;
  last: boolean;
}) {
  const strokeWidth = 1.5;
  const curveRadius = 10;
  const branchWidth = 20;
  const halfRow = 16;

  const svgHeight = halfRow * 2;

  const trunkEnd = last ? halfRow : svgHeight;
  const d = [
    `M${strokeWidth / 2} 0 V${halfRow - curveRadius}`,
    `Q${strokeWidth / 2} ${halfRow} ${strokeWidth / 2 + curveRadius} ${halfRow}`,
    `H${branchWidth}`,
    ...(last ? [] : [`M${strokeWidth / 2} ${halfRow} V${trunkEnd}`]),
  ].join(" ");

  return (
    <div className="relative flex items-center">
      <svg
        aria-hidden
        className="shrink-0 text-border"
        fill="none"
        height={svgHeight}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={strokeWidth}
        width={branchWidth}
      >
        <path d={d} />
      </svg>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

export function AppSidebar({
  collapsed,
  onToggleCollapsed,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { startFlow } = useFlow();
  const sessionQuery = AuthQueries.useFetchSession();
  const logoutAction = AuthQueries.useLogout();

  const user = sessionQuery.data;
  const displayName = user?.getDisplayName() ?? "User";
  const compactName = formatCompactName(displayName) || displayName;
  const initials = getInitials(displayName) || "U";

  const isWalletSection = pathname.startsWith("/wallets");
  const isBalancesActive = pathname === "/wallets/balances";
  const isTransactionsActive = pathname === "/wallets/transactions";

  const [isWalletsExpanded, setIsWalletsExpanded] = React.useState(false);
  const isWalletNavButtonActive =
    isWalletSection && (collapsed || !isWalletsExpanded);

  // Expand when navigating to a wallet sub-page
  React.useEffect(() => {
    if (isBalancesActive) {
      setIsWalletsExpanded(true);
    }
  }, [isBalancesActive]);

  async function handleSignOut() {
    try {
      await logoutAction.mutateAsync();
      router.replace("/login");
      router.refresh();
    } catch {}
  }

  return (
    <aside
      className={cn(
        "border-b border-sidebar-border bg-sidebar transition-[width] lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r",
        collapsed ? "lg:w-[5.5rem]" : "lg:w-[15.5rem]",
      )}
    >
      <div className="flex h-full flex-col">
        <div
          className={cn(
            "flex h-14 items-center justify-center",
            collapsed ? "px-4 justify-center" : "px-4 sm:px-6",
          )}
        >
          <Link
            className={cn(
              "flex items-center gap-3",
              collapsed && "lg:justify-center",
            )}
            href="/wallets"
            title="TemboPlus"
          >
            <Image
              alt="TemboPlus"
              className="dark:brightness-0 dark:invert"
              height={10}
              priority
              src="/logo-horiz.png"
              width={100}
              style={{ filter: "brightness(0)" }}
            />
          </Link>
        </div>

        <div
          className={cn(
            "flex flex-1 flex-col py-6",
            collapsed ? "px-3" : "px-4 sm:px-6",
          )}
        >
          <div className="space-y-6">
            <div className="space-y-1.5">
              <p className={cn(sectionTitleClasses, collapsed && "lg:hidden")}>
                Accounts
              </p>
              <div className="space-y-0">
                <div>
                  <button
                    className={cn(
                      navItemClasses,
                      isWalletSection
                        ? isWalletNavButtonActive
                          ? "!bg-primary text-primary-foreground hover:!bg-primary/95 hover:text-primary-foreground"
                          : "!bg-transparent text-foreground hover:bg-muted/60"
                        : "!bg-transparent text-muted-foreground hover:bg-muted/60",
                      collapsed && "justify-center px-0",
                    )}
                    onClick={() => {
                      setIsWalletsExpanded((current) => !current);
                    }}
                    type="button"
                  >
                    <WalletCards className="size-4" />
                    <span
                      className={cn(
                        "flex-1 text-left",
                        collapsed && "lg:hidden",
                      )}
                    >
                      Wallets
                    </span>
                    <ChevronDown
                      className={cn(
                        "size-3.5 transition-transform duration-200",
                        isWalletsExpanded && "rotate-180",
                        collapsed && "lg:hidden",
                      )}
                      strokeWidth={2.5}
                    />
                  </button>
                  {!collapsed && isWalletsExpanded ? (
                    <div className="relative ml-[1.35rem]">
                      <NavTreeItem last={false}>
                        <Link
                          className={cn(
                            isBalancesActive
                              ? activeSubNavLinkClasses
                              : subNavLinkClasses,
                          )}
                          href="/wallets/balances"
                          title="Balances"
                        >
                          Balances
                        </Link>
                      </NavTreeItem>
                      <NavTreeItem last>
                        <Link
                          className={cn(
                            isTransactionsActive
                              ? activeSubNavLinkClasses
                              : subNavLinkClasses,
                          )}
                          href="/wallets/transactions"
                          title="Transactions"
                        >
                          Transactions
                        </Link>
                      </NavTreeItem>
                    </div>
                  ) : null}
                </div>
                <button
                  className={cn(
                    buttonVariants({ size: "lg", variant: "ghost" }),
                    "w-full justify-start gap-2.5 rounded-[var(--radius)] shadow-none text-muted-foreground",
                    collapsed && "justify-center px-0",
                  )}
                  onClick={() => {
                    startFlow(Flow.Transfer, {});
                  }}
                  title="Transfers"
                  type="button"
                >
                  <ArrowLeftRight className="size-4" />
                  <span className={cn(collapsed && "lg:hidden")}>
                    Transfers
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className={cn(sectionTitleClasses, collapsed && "lg:hidden")}>
                Management
              </p>
              <div className="space-y-0">
                <div
                  aria-disabled="true"
                  className={cn(
                    disabledNavClasses,
                    collapsed && "justify-center px-0",
                  )}
                  title="Settlements is coming soon"
                >
                  <Landmark className="size-4" />
                  <span className={cn(collapsed && "lg:hidden")}>
                    Settlements
                  </span>
                  <Badge
                    className={cn("ml-auto", collapsed && "lg:hidden")}
                    variant="secondary"
                  >
                    Soon
                  </Badge>
                </div>
                <div
                  aria-disabled="true"
                  className={cn(
                    disabledNavClasses,
                    collapsed && "justify-center px-0",
                  )}
                  title="Team is coming soon"
                >
                  <Users className="size-4" />
                  <span className={cn(collapsed && "lg:hidden")}>Team</span>
                  <Badge
                    className={cn("ml-auto", collapsed && "lg:hidden")}
                    variant="secondary"
                  >
                    Soon
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          className={cn(
            "pb-4",
            collapsed ? "px-3" : "px-4 sm:px-6",
          )}
        >
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Account menu"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "h-auto w-full justify-start gap-3 rounded-[var(--radius)] px-2 py-2 shadow-none",
                collapsed && "justify-center px-0",
              )}
              disabled={logoutAction.isPending}
            >
              <Avatar size="sm">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span
                className={cn(
                  "min-w-0 flex-1 truncate text-left",
                  collapsed && "lg:hidden",
                )}
              >
                {compactName}
              </span>
              <ChevronDown
                className={cn(
                  "size-3.5 text-muted-foreground",
                  collapsed && "lg:hidden",
                )}
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-64"
              side="right"
              sideOffset={8}
            >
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

          <Separator className="my-3" />

          <Button
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "hidden w-full justify-start gap-2.5 rounded-[var(--radius)] shadow-none lg:inline-flex",
              collapsed && "justify-center px-0",
            )}
            onClick={onToggleCollapsed}
            size="lg"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            variant="ghost"
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
            <span className={cn(collapsed && "lg:hidden")}>
              {collapsed ? "Expand" : "Collapse"}
            </span>
          </Button>
        </div>
      </div>
    </aside>
  );
}
