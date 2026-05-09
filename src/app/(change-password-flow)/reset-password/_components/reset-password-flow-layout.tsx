"use client";

import * as React from "react";
import { X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { AuthQueries } from "@/domains/auth/queries";
import { Button } from "@/shared/components/ui/button";
import { formatCompactName } from "@/shared/lib/formatters";

export function ResetPasswordFlowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const sessionQuery = AuthQueries.useFetchSession();
  const displayName = sessionQuery.data?.getDisplayName() ?? "User";
  const compactName = formatCompactName(displayName) || displayName;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:backdrop-blur">
        <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-card ring-1 ring-border">
              <Image
                alt="TemboPlus"
                className="size-5 dark:brightness-0 dark:invert"
                height={20}
                priority
                src="/tembo-logo.svg"
                width={20}
              />
            </div>
            <span className="truncate text-sm font-semibold text-foreground">
              TemboPlus Dashboard
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="max-w-32 truncate text-sm text-muted-foreground sm:max-w-64">
              {compactName}
            </span>
            <Button
              aria-label="Close change password"
              onClick={() => router.push("/wallets")}
              size="icon-sm"
              title="Close"
              variant="outline"
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 items-center justify-center px-4 py-8 sm:px-6">
        {children}
      </main>
    </div>
  );
}
