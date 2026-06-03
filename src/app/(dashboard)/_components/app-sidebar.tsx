"use client";

import {
  ArrowLeftRight,
  Landmark,
  LoaderCircle,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  User,
  Users,
  WalletCards,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { Flow, useFlow } from "@/flows";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { buttonVariants } from "@/shared/components/ui/button-variants";
import { Separator } from "@/shared/components/ui/separator";
import { formatCompactName } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import pkg from "../../../../package.json";

const sectionTitleClasses = "text-xs font-medium text-muted-foreground/70 tracking-wide";
const navItemClasses = cn(
  buttonVariants({ size: "lg", variant: "ghost" }),
  "w-full justify-start gap-2.5 rounded-[var(--radius)] px-3 shadow-none",
);
const activeNavClasses =
  "bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";
const inactiveNavClasses =
  "text-sidebar-foreground/70 hover:bg-muted/60 hover:text-sidebar-foreground";
const disabledNavClasses = cn(
  navItemClasses,
  "cursor-not-allowed bg-transparent text-muted-foreground hover:bg-muted/60 hover:text-muted-foreground",
);

const MAIN_NAV = [
  {
    href: "/wallets",
    icon: WalletCards,
    label: "Wallets",
    match: (pathname: string) => pathname.startsWith("/wallets"),
  },
] as const;

const BOTTOM_NAV = [
  {
    href: "/settings",
    icon: Settings,
    label: "Settings",
  },
] as const;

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
            "flex h-20 items-center justify-start",
            collapsed ? "px-4 lg:justify-center" : "px-4 sm:px-6",
          )}
        >
          <Link
            aria-label="TemboPlus"
            className={cn("flex items-center", collapsed && "lg:justify-center")}
            href="/wallets"
            title="TemboPlus"
          >
            <Image
              alt="TemboPlus"
              className={cn("dark:brightness-0 dark:invert", collapsed && "lg:hidden")}
              height={10}
              priority
              src="/logo-horiz.png"
              width={130}
              style={{ filter: "brightness(0)" }}
            />
            <Image
              alt=""
              aria-hidden="true"
              className={cn("hidden size-8 dark:brightness-0 dark:invert", collapsed && "lg:block")}
              height={32}
              priority
              src="/tembo-logo.svg"
              width={32}
              style={{ filter: "brightness(0)" }}
            />
          </Link>
        </div>

        <div className={cn("flex flex-1 flex-col py-6", collapsed ? "px-3" : "px-4 sm:px-6")}>
          <div className="space-y-6">
            <div className="space-y-1.5">
              <p className={cn(sectionTitleClasses, collapsed && "lg:hidden")}>Accounts</p>
              <div className="space-y-0">
                {MAIN_NAV.map((item) => (
                  <NavLink collapsed={collapsed} item={item} key={item.href} pathname={pathname} />
                ))}
                <button
                  className={cn(
                    navItemClasses,
                    inactiveNavClasses,
                    collapsed && "justify-center px-0",
                  )}
                  onClick={() => {
                    startFlow(Flow.Transfer, {});
                  }}
                  title="Transfers"
                  type="button"
                >
                  <ArrowLeftRight className="size-4" />
                  <span className={cn(collapsed && "lg:hidden")}>Transfers</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <p className={cn(sectionTitleClasses, collapsed && "lg:hidden")}>Management</p>
              <div className="space-y-0">
                <div
                  aria-disabled="true"
                  className={cn(disabledNavClasses, collapsed && "justify-center px-0")}
                  title="Settlements is coming soon"
                >
                  <Landmark className="size-4" />
                  <span className={cn(collapsed && "lg:hidden")}>Settlements</span>
                  <Badge className={cn("ml-auto", collapsed && "lg:hidden")} variant="secondary">
                    Soon
                  </Badge>
                </div>
                <div
                  aria-disabled="true"
                  className={cn(disabledNavClasses, collapsed && "justify-center px-0")}
                  title="Team is coming soon"
                >
                  <Users className="size-4" />
                  <span className={cn(collapsed && "lg:hidden")}>Team</span>
                  <Badge className={cn("ml-auto", collapsed && "lg:hidden")} variant="secondary">
                    Soon
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={cn("pb-4", collapsed ? "px-3" : "px-4 sm:px-6")}>
          <nav className="flex flex-col gap-1">
            {BOTTOM_NAV.map((item) => (
              <NavLink collapsed={collapsed} item={item} key={item.href} pathname={pathname} />
            ))}
          </nav>

          <Separator className="my-3 bg-sidebar-border" />

          <IdentityRow
            collapsed={collapsed}
            compactName={compactName}
            displayName={displayName}
            email={user?.email}
          />

          <Button
            className={cn(
              "mt-1 w-full justify-start gap-2.5 rounded-[var(--radius)]",
              collapsed && "justify-center px-0",
            )}
            disabled={logoutAction.isPending}
            onClick={() => {
              void handleSignOut();
            }}
            size="lg"
            title="Sign out"
            variant="destructive"
          >
            {logoutAction.isPending ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <LogOut className="size-4" />
            )}
            <span className={cn(collapsed && "lg:hidden")}>
              {logoutAction.isPending ? "Signing out…" : "Sign out"}
            </span>
          </Button>

          <div
            className={cn(
              "mt-3 flex flex-col gap-0.5 px-3 text-[10px] leading-tight text-muted-foreground/70",
              collapsed && "lg:hidden",
            )}
          >
            <span>TemboPlus Dashboard</span>
            <span>v{pkg.version}</span>
          </div>

          <Separator className="my-3 bg-sidebar-border" />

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

type NavItem = (typeof MAIN_NAV)[number] | (typeof BOTTOM_NAV)[number];

function NavLink({
  collapsed,
  item,
  pathname,
}: {
  collapsed: boolean;
  item: NavItem;
  pathname: string;
}) {
  const active =
    "match" in item
      ? item.match(pathname)
      : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const Icon = item.icon;

  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        navItemClasses,
        active ? activeNavClasses : inactiveNavClasses,
        collapsed && "justify-center px-0",
      )}
      href={item.href}
      title={item.label}
    >
      <Icon className="size-4" />
      <span className={cn("flex-1 text-left", collapsed && "lg:hidden")}>{item.label}</span>
    </Link>
  );
}

function IdentityRow({
  collapsed,
  compactName,
  displayName,
  email,
}: {
  collapsed: boolean;
  compactName: string;
  displayName: string;
  email?: string;
}) {
  return (
    <div
      className={cn(
        "flex w-full items-center gap-2.5 rounded-[var(--radius)] px-3 py-2",
        collapsed && "justify-center px-0",
      )}
      title={email ? `${displayName} (${email})` : displayName}
    >
      <User className="size-4 shrink-0 text-sidebar-foreground/70" />
      <div className={cn("flex min-w-0 flex-1 flex-col leading-tight", collapsed && "lg:hidden")}>
        <span className="truncate text-sm font-medium text-sidebar-foreground">{compactName}</span>
        {email ? <span className="truncate text-xs text-muted-foreground">{email}</span> : null}
      </div>
    </div>
  );
}
