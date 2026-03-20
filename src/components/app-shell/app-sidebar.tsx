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

const disabledNavClasses =
  "flex items-center gap-2.5 rounded-[calc(var(--radius)+0.1rem)] border border-transparent px-3 py-2 text-sm text-muted-foreground";

const sectionTitleClasses =
  "text-xs font-medium uppercase text-muted-foreground";

export function AppSidebar() {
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
    <aside className="border-b border-sidebar-border bg-sidebar lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center border-b border-sidebar-border px-4 sm:px-6">
          <Link className="flex items-center gap-3" href="/wallets">
            <div className="flex size-9 items-center justify-center rounded-xl bg-card ring-1 ring-border">
              <Image
                alt="TemboPlus"
                className="size-6"
                height={24}
                priority
                src="/tembo-logo.svg"
                width={24}
              />
            </div>
            <span className="text-base font-semibold text-sidebar-foreground">
              TemboPlus
            </span>
          </Link>
        </div>

        <div className="flex flex-1 flex-col px-4 py-6 sm:px-6">
          <div className="space-y-9">
            <div className="space-y-2">
              <p className={sectionTitleClasses}>ACCOUNTS</p>
              <Link
                className={cn(
                  buttonVariants({ size: "lg", variant: "secondary" }),
                  "w-full justify-start gap-2.5 rounded-[calc(var(--radius)+0.1rem)] bg-sidebar-accent text-foreground shadow-none hover:bg-sidebar-accent",
                )}
                href="/wallets"
              >
                <WalletCards className="size-4 text-sidebar-accent-foreground" />
                Wallets
              </Link>
            </div>

            <div className="space-y-0">
              <p className={sectionTitleClasses}>MANAGEMENT</p>
              <div className={disabledNavClasses}>
                <Users className="size-4" />
                <span>Team</span>
                <Badge className="ml-auto" variant="outline">
                  Soon
                </Badge>
              </div>
              <div className={disabledNavClasses}>
                <Landmark className="size-4" />
                <span>Settlements</span>
                <Badge className="ml-auto" variant="outline">
                  Soon
                </Badge>
              </div>
            </div>
          </div>

          <div className="mt-auto border-t border-sidebar-border pt-6">
            <Button
              className="w-full justify-start"
              disabled={logoutAction.isPending}
              onClick={() => {
                void handleSignOut();
              }}
              variant="destructive"
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
