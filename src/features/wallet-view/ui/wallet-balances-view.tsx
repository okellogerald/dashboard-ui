"use client";

import * as React from "react";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw, WalletCards } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { authQueryKeys } from "@/domains/auth/queries";
import { WalletQueries, walletQueryKeys } from "@/domains/wallet/queries";
import { WalletTypeBadge } from "@/features/wallet-view/ui/wallet-type-badge";
import { toWalletViewModel } from "@/features/wallet-view/presenters";
import { formatCurrency } from "@/lib/formatters";
import { Flow, useFlow } from "@/lib/flows";
import { UserPreferences } from "@/lib/user-preferences";
import type { Wallet } from "@/lib/tembo-dashboard";

export function WalletBalancesView() {
  const queryClient = useQueryClient();
  const { startFlow } = useFlow();
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? [];

  const isRefreshing =
    useIsFetching({
      predicate: (query) =>
        query.queryKey[0] === authQueryKeys.all[0] ||
        query.queryKey[0] === walletQueryKeys.all[0],
    }) > 0;

  React.useEffect(() => {
    UserPreferences.setDefaultWalletTab("balances");
  }, []);

  function openWalletInfo(wallet: Wallet) {
    startFlow(Flow.WalletInfo, { wallet });
  }

  async function refreshDashboard() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: authQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: walletQueryKeys.all }),
    ]);
  }

  if (walletsQuery.isLoading) {
    return (
      <Card className="flex min-h-[40vh] flex-col">
        <CardContent className="flex flex-1 items-center justify-center">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (walletsQuery.isError) {
    return (
      <Card>
        <CardContent className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
          <WalletCards className="size-10 text-muted-foreground" />
          <div className="space-y-1">
            <p className="font-medium">Wallets are unavailable.</p>
            <p className="text-sm text-muted-foreground">
              {walletsQuery.error.message}
            </p>
          </div>
          <Button
            onClick={() => {
              void refreshDashboard();
            }}
            variant="outline"
          >
            <RefreshCw className="size-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (wallets.length === 0) {
    return (
      <Card>
        <CardContent className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
          <WalletCards className="size-10 text-muted-foreground" />
          <div className="space-y-1">
            <p className="font-medium">No wallets available.</p>
            <p className="text-sm text-muted-foreground">
              There are no wallets linked to this account yet.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex min-h-0 flex-1 flex-col gap-0 py-0">
      <CardHeader className="flex shrink-0 flex-col gap-4 px-5 pt-5 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-base">Wallet Balances</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            {wallets.length} linked {wallets.length === 1 ? "account" : "accounts"}
          </p>
        </div>

        <Button
          disabled={isRefreshing}
          onClick={() => {
            void refreshDashboard();
          }}
          size="sm"
          variant="outline"
        >
          <RefreshCw className={isRefreshing ? "size-4 animate-spin" : "size-4"} />
          Refresh
        </Button>
      </CardHeader>
      <Separator className="shrink-0" />
      <CardContent className="flex flex-1 flex-col px-5 pt-4 pb-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {wallets.map((wallet) => {
            const vm = toWalletViewModel(wallet);

            return (
              <Card
                aria-label={`Open details for ${wallet.accountName}`}
                className="min-h-[12.5rem] cursor-pointer gap-1 border border-border/70 bg-background py-4 shadow-none transition-[border-color,box-shadow] hover:border-border hover:shadow-[var(--surface-shadow)]"
                key={wallet.id}
                onClick={() => {
                  openWalletInfo(wallet);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openWalletInfo(wallet);
                  }
                }}
                role="button"
                size="sm"
                tabIndex={0}
              >
                <CardHeader className="gap-3">
                  <CardTitle className="truncate text-[15px]">
                    {wallet.accountName}
                  </CardTitle>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <WalletTypeBadge wallet={wallet} />
                    <span className="shrink-0 font-medium">{wallet.currency}</span>
                    <span className="size-1 rounded-full bg-border" />
                    <span className="truncate" title={vm.country}>
                      {vm.flag} {vm.country}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="mt-auto space-y-1.5">
                  <p className="text-sm text-muted-foreground">
                    Available balance
                  </p>
                  <p className="text-[1.9rem] font-semibold tracking-tight text-foreground">
                    {formatCurrency(
                      wallet.balance.numericValue,
                      wallet.currency,
                    )}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
