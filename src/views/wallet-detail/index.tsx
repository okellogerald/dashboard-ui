"use client";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import type { Wallet } from "@temboplus/tembo-dashboard";
import { Loader2, RefreshCw, WalletCards } from "lucide-react";
import * as React from "react";
import { authQueryKeys } from "@/domains/auth/queries";
import { WalletQueries, walletQueryKeys } from "@/domains/wallet/queries";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { getWalletKind } from "@/shared/lib/wallet-view/presenters";
import { CollectionTransactionHistory } from "./components/collection-history/collection-transaction-history";
import { DisbursementTransactionHistory } from "./components/disbursement-history/disbursement-transaction-history";
import { WalletStatementView } from "./components/wallet-statement/wallet-statement-view";
import { WalletTopbar } from "./components/wallet-topbar";
import { WalletHistoryView } from "./types";

const EMPTY_WALLETS: Wallet[] = [];

export function WalletDetailView({ accountNo }: { accountNo: string }) {
  const queryClient = useQueryClient();
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? EMPTY_WALLETS;
  const selectedWallet = wallets.find((wallet) => wallet.accountNo === accountNo) ?? null;
  const [view, setView] = React.useState<WalletHistoryView>(WalletHistoryView.TransactionsHistory);

  const isRefreshing =
    useIsFetching({
      predicate: (query) =>
        query.queryKey[0] === authQueryKeys.all[0] || query.queryKey[0] === walletQueryKeys.all[0],
    }) > 0;

  async function refreshDashboard() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: authQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: walletQueryKeys.all }),
    ]);
  }

  if (walletsQuery.isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (walletsQuery.isError) {
    return (
      <Card>
        <CardContent className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
          <WalletCards className="size-10 text-muted-foreground" />
          <div className="space-y-1">
            <p className="font-medium">Wallets are unavailable.</p>
            <p className="text-sm text-muted-foreground">{walletsQuery.error.message}</p>
          </div>
          <Button
            onClick={() => {
              void refreshDashboard();
            }}
            variant="outline"
          >
            <RefreshCw className={isRefreshing ? "size-4 animate-spin" : "size-4"} />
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
    <>
      <WalletTopbar selectedWallet={selectedWallet} wallets={wallets} />
      <div className="overflow-visible p-4 h-full">
        <Card className="flex h-full min-h-0 flex-1 flex-col shadow-[var(--card-glow)]">
          {selectedWallet ? (
            view === WalletHistoryView.WalletStatement ? (
              <WalletStatementView
                key={selectedWallet.id}
                onViewChange={setView}
                view={view}
                wallet={selectedWallet}
              />
            ) : getWalletKind(selectedWallet) === "collection" ? (
              <CollectionTransactionHistory
                key={selectedWallet.id}
                onViewChange={setView}
                view={view}
                wallet={selectedWallet}
              />
            ) : (
              <DisbursementTransactionHistory
                key={selectedWallet.id}
                onViewChange={setView}
                view={view}
                wallet={selectedWallet}
              />
            )
          ) : (
            <CardContent className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
              <WalletCards className="size-10 text-muted-foreground" />
              <div className="space-y-1">
                <p className="font-medium">Choose a wallet.</p>
                <p className="text-sm text-muted-foreground">
                  Select a wallet to view its transaction history.
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </>
  );
}
