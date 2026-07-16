"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Landmark,
  LoaderCircle,
  LogOut,
  type LucideIcon,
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
import { WalletQueries } from "@/domains/wallet/queries";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { buttonVariants } from "@/shared/components/ui/button-variants";
import { Separator } from "@/shared/components/ui/separator";
import { formatCompactName } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import { getWalletKind } from "@/shared/lib/wallet-view/presenters";
import pkg from "../../../../package.json";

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
  "cursor-not-allowed bg-transparent text-sidebar-foreground/70 hover:bg-muted/60 hover:text-sidebar-foreground/70",
);

const EMPTY_WALLETS: Wallet[] = [];

type MainNavItem = {
  active?: boolean;
  disabled?: boolean;
  disabledTitle?: string;
  href: string | null;
  icon: LucideIcon;
  key: string;
  label: string;
};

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
  const sessionQuery = AuthQueries.useFetchSession();
  const logoutAction = AuthQueries.useLogout();
  const walletsQuery = WalletQueries.useFetchAllWallets();

  const user = sessionQuery.data;
  const displayName = user?.getDisplayName() ?? "User";
  const compactName = formatCompactName(displayName) || displayName;

  const wallets = walletsQuery.data ?? EMPTY_WALLETS;
  const walletsLoaded = !walletsQuery.isLoading;
  const collectionWallets = wallets.filter((wallet) => getWalletKind(wallet) === "collection");
  const payoutWallets = wallets.filter((wallet) => getWalletKind(wallet) === "disbursement");

  // The wallet detail route (/balances/[accountNo]) serves both Collections and
  // Payouts; the current wallet's kind decides which item is active.
  const walletDetailMatch = /^\/balances\/([^/]+)/.exec(pathname);
  const currentAccountNo = walletDetailMatch ? decodeURIComponent(walletDetailMatch[1]) : null;
  const currentWallet = currentAccountNo
    ? (wallets.find((wallet) => wallet.accountNo === currentAccountNo) ?? null)
    : null;
  const currentKind = currentWallet ? getWalletKind(currentWallet) : null;

  // Stay on the current wallet when it already matches the kind; otherwise open
  // the first wallet of that kind.
  function walletKindHref(kind: "collection" | "disbursement", kindWallets: Wallet[]) {
    if (currentKind === kind && currentAccountNo) {
      return `/balances/${encodeURIComponent(currentAccountNo)}`;
    }

    const first = kindWallets[0];
    return first ? `/balances/${encodeURIComponent(first.accountNo)}` : null;
  }

  const mainNav: MainNavItem[] = [
    {
      active: pathname === "/balances",
      href: "/balances",
      icon: WalletCards,
      key: "balances",
      label: "Balances",
    },
    {
      active: currentKind === "collection",
      disabled: walletsLoaded && collectionWallets.length === 0,
      disabledTitle: "No collection wallets yet",
      href: walletKindHref("collection", collectionWallets),
      icon: ArrowDownToLine,
      key: "collections",
      label: "Collections",
    },
    {
      active: currentKind === "disbursement",
      disabled: walletsLoaded && payoutWallets.length === 0,
      disabledTitle: "No disbursement wallets yet",
      href: walletKindHref("disbursement", payoutWallets),
      icon: ArrowUpFromLine,
      key: "payouts",
      label: "Disbursements",
    },
    {
      active: pathname.startsWith("/settlements"),
      href: "/settlements",
      icon: Landmark,
      key: "settlements",
      label: "Settlements",
    },
  ];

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
            href="/balances"
            title="TemboPlus"
          >
            <Image
              alt="TemboPlus"
              className={cn("brightness-0 dark:invert", collapsed && "lg:hidden")}
              height={10}
              priority
              src="/logo-horiz.png"
              width={130}
            />
            <Image
              alt=""
              aria-hidden="true"
              className={cn("hidden size-8 brightness-0 dark:invert", collapsed && "lg:block")}
              height={32}
              priority
              src="/tembo-logo.svg"
              width={32}
            />
          </Link>
        </div>

        <div className={cn("flex flex-1 flex-col py-6", collapsed ? "px-3" : "px-4 sm:px-6")}>
          <nav className="space-y-0">
            {mainNav.map((item) => (
              <MainNavLink collapsed={collapsed} item={item} key={item.key} />
            ))}
            <div
              aria-disabled="true"
              className={cn(disabledNavClasses, collapsed && "justify-center px-0")}
              title="Team is coming soon"
            >
              <Users className="size-4" />
              <span className={cn("flex-1 text-left", collapsed && "lg:hidden")}>Team</span>
              <Badge className={cn("ml-auto", collapsed && "lg:hidden")} variant="secondary">
                Soon
              </Badge>
            </div>
          </nav>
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

type NavItem = (typeof BOTTOM_NAV)[number];

function NavLink({
  collapsed,
  item,
  pathname,
}: {
  collapsed: boolean;
  item: NavItem;
  pathname: string;
}) {
  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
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

function MainNavLink({ collapsed, item }: { collapsed: boolean; item: MainNavItem }) {
  const Icon = item.icon;

  if (item.disabled) {
    return (
      <div
        aria-disabled="true"
        className={cn(disabledNavClasses, collapsed && "justify-center px-0")}
        title={item.disabledTitle ?? item.label}
      >
        <Icon className="size-4" />
        <span className={cn("flex-1 text-left", collapsed && "lg:hidden")}>{item.label}</span>
      </div>
    );
  }

  return (
    <Link
      aria-current={item.active ? "page" : undefined}
      className={cn(
        navItemClasses,
        item.active ? activeNavClasses : inactiveNavClasses,
        collapsed && "justify-center px-0",
      )}
      href={item.href ?? "/balances"}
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
