"use client";

import Image from "next/image";
import Link from "next/link";
import { Landmark, LogOut, WalletCards, Users } from "lucide-react";
import { useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { cn } from "@/lib/utils";

const sectionTitleClasses = "text-xs font-medium text-muted-foreground/70 tracking-wide";
const navItemClasses = cn(
  buttonVariants({ size: "lg", variant: "secondary" }),
  "w-full justify-start gap-2.5 rounded-[calc(var(--radius)+0.1rem)] shadow-none",
);
const activeNavClasses = cn(
  navItemClasses,
  "relative bg-sidebar-accent text-foreground hover:bg-sidebar-accent before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:h-4 before:w-[3px] before:rounded-full before:bg-primary",
);
const disabledNavClasses = cn(
  navItemClasses,
  "cursor-not-allowed bg-transparent text-muted-foreground hover:bg-muted/60 hover:text-muted-foreground",
);

export function AppSidebar({
  collapsed,
}: {
  collapsed: boolean;
}) {
  const router = useRouter();
  const logoutAction = AuthQueries.useLogout();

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
        collapsed ? "lg:w-[5.5rem]" : "lg:w-[17rem]",
      )}
    >
      <div className="flex h-full flex-col">
        <div
          className={cn(
            "flex h-14 items-center border-b border-sidebar-border",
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
            <div className="flex size-9 items-center justify-center rounded-xl bg-card ring-1 ring-border">
              <Image
                alt="TemboPlus"
                className="size-6 dark:brightness-0 dark:invert"
                height={24}
                priority
                src="/tembo-logo.svg"
                width={24}
              />
            </div>
            <span
              className={cn(
                "text-base font-semibold text-sidebar-foreground",
                collapsed && "lg:hidden",
              )}
            >
              TemboPlus
            </span>
          </Link>
        </div>

        <div
          className={cn(
            "flex flex-1 flex-col py-6",
            collapsed ? "px-3" : "px-4 sm:px-6",
          )}
        >
          <div className="space-y-9">
            <div className="space-y-2">
              <p className={cn(sectionTitleClasses, collapsed && "lg:hidden")}>Accounts</p>
              <Link
                className={cn(activeNavClasses, collapsed && "justify-center px-0")}
                href="/wallets"
                title="Wallets"
              >
                <WalletCards className="size-4 text-sidebar-accent-foreground" />
                <span className={cn(collapsed && "lg:hidden")}>Wallets</span>
              </Link>
            </div>

            <div className="space-y-3">
              <p className={cn(sectionTitleClasses, collapsed && "lg:hidden")}>Management</p>
              <div className="space-y-0">
                <div
                  aria-disabled="true"
                  className={cn(disabledNavClasses, collapsed && "justify-center px-0")}
                  title="Team is coming soon"
                >
                  <Users className="size-4" />
                  <span className={cn(collapsed && "lg:hidden")}>Team</span>
                  <Badge className={cn("ml-auto", collapsed && "lg:hidden")} variant="outline">
                    Soon
                  </Badge>
                </div>
                <div
                  aria-disabled="true"
                  className={cn(disabledNavClasses, collapsed && "justify-center px-0")}
                  title="Settlements is coming soon"
                >
                  <Landmark className="size-4" />
                  <span className={cn(collapsed && "lg:hidden")}>Settlements</span>
                  <Badge className={cn("ml-auto", collapsed && "lg:hidden")} variant="outline">
                    Soon
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-auto border-t border-sidebar-border pt-6">
            <Button
              className={cn(
                "w-full",
                collapsed ? "justify-center px-0" : "justify-start",
              )}
              disabled={logoutAction.isPending}
              onClick={() => {
                void handleSignOut();
              }}
              title="Sign out"
              variant="destructive"
            >
              <LogOut className="size-4" />
              <span className={cn(collapsed && "lg:hidden")}>Sign out</span>
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
