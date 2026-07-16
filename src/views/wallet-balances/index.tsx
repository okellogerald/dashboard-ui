"use client";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import type { Wallet } from "@temboplus/tembo-dashboard";
import { ArrowLeftRight, Loader2, RefreshCw, RotateCw, WalletCards } from "lucide-react";
import { useRouter } from "next/navigation";
import { authQueryKeys } from "@/domains/auth/queries";
import { WalletQueries, walletQueryKeys } from "@/domains/wallet/queries";
import { useTransferFunds } from "@/flows/transfer-funds";
import { PageTopbar } from "@/shared/components/page-topbar";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { toWalletViewModel } from "@/shared/lib/wallet-view/presenters";

const EMPTY_WALLETS: Wallet[] = [];

export function WalletBalancesView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const transferFunds = useTransferFunds();
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? EMPTY_WALLETS;

  const isRefreshing =
    useIsFetching({
      predicate: (query) =>
        query.queryKey[0] === authQueryKeys.all[0] || query.queryKey[0] === walletQueryKeys.all[0],
    }) > 0;

  const isInitialLoading = walletsQuery.isLoading;
  const shouldShowState = isInitialLoading || walletsQuery.isError || wallets.length === 0;

  function openWalletDetails(wallet: Wallet) {
    router.push(`/statements?wallet=${encodeURIComponent(wallet.accountNo)}`);
  }

  async function refreshDashboard() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: authQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: walletQueryKeys.all }),
    ]);
  }

  return (
    <>
      <PageTopbar
        actions={
          <>
            <Button
              onClick={() => {
                void transferFunds.start();
              }}
              size="sm"
              title="Transfer between wallets"
            >
              <ArrowLeftRight className="size-4" />
              Transfer
            </Button>
            <Button
              aria-label="Refresh wallets"
              disabled={isRefreshing}
              onClick={() => {
                void refreshDashboard();
              }}
              size="sm"
              title="Refresh wallets"
              variant="outline"
            >
              <RotateCw className={isRefreshing ? "size-4 animate-spin" : "size-4"} />
            </Button>
          </>
        }
        meta={<span>Available balances across all your linked wallets</span>}
        title="Balances"
      />
      <div className="flex flex-1 flex-col overflow-visible p-4">
        <Card className="flex min-h-0 flex-1 flex-col shadow-[var(--card-glow)]">
          <CardContent className="flex min-h-0 flex-1 flex-col">
            {shouldShowState ? (
              <div className="flex flex-1 items-center justify-center px-4 py-10 text-center">
                {isInitialLoading ? (
                  <div className="inline-flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    Loading wallets…
                  </div>
                ) : walletsQuery.isError ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                      <WalletCards className="size-5 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">
                        Wallets are unavailable.
                      </p>
                      <p className="max-w-md text-xs text-muted-foreground">
                        {walletsQuery.error.message}
                      </p>
                    </div>
                    <Button
                      onClick={() => {
                        void refreshDashboard();
                      }}
                      size="sm"
                      variant="outline"
                    >
                      <RefreshCw className="size-4" />
                      Retry
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                      <WalletCards className="size-5 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-foreground">No wallets available.</p>
                      <p className="text-xs text-muted-foreground">
                        There are no wallets linked to this account yet.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {wallets.map((wallet) => {
                  const vm = toWalletViewModel(wallet);

                  return (
                    <Card
                      aria-label={`Open statement for ${wallet.accountName}`}
                      className="min-h-50 cursor-pointer gap-1 border border-border/70 bg-surface py-4 shadow-none transition-[border-color,box-shadow] hover:border-border hover:shadow-[var(--surface-shadow)] dark:border-white/10 dark:bg-secondary dark:hover:border-white/15 dark:hover:shadow-[0_0_24px_0_rgba(255,255,255,0.04)]"
                      key={wallet.id}
                      onClick={() => {
                        openWalletDetails(wallet);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          openWalletDetails(wallet);
                        }
                      }}
                      role="button"
                      size="sm"
                      tabIndex={0}
                    >
                      <CardHeader className="gap-3">
                        <CardTitle className="truncate text-[15px]">{wallet.accountName}</CardTitle>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <WalletTypeBadge wallet={wallet} />
                          <span className="shrink-0 font-medium">{wallet.currency}</span>
                          <span className="size-1 rounded-full bg-border" />
                          <span className="truncate" title={vm.country}>
                            {vm.country}
                          </span>
                        </div>
                      </CardHeader>

                      <CardContent className="mt-auto space-y-1">
                        <p className="text-xs font-medium text-muted-foreground">
                          Available balance
                        </p>
                        <p className="text-[1.5rem] font-medium tracking-tight text-foreground">
                          {wallet.balance.toWholeNumber(true)}
                        </p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
