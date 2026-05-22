"use client";

import * as React from "react";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw, WalletCards } from "lucide-react";

import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { AppTopbar } from "@/app/(dashboard)/_components/app-topbar";
import { authQueryKeys } from "@/domains/auth/queries";
import { walletQueryKeys } from "@/domains/wallet/queries";
import { getWalletKind } from "@/shared/lib/wallet-view/presenters";
import { CollectionTransactionHistory } from "@/app/(dashboard)/wallets/_components/collection-history/collection-transaction-history";
import { DisbursementTransactionHistory } from "@/app/(dashboard)/wallets/_components/disbursement-history/disbursement-transaction-history";
import { useWalletSelection } from "@/app/(dashboard)/wallets/_components/use-wallet-selection";
import { WalletStatementView } from "@/app/(dashboard)/wallets/_components/wallet-statement/wallet-statement-view";
import { WalletHistoryView } from "@/app/(dashboard)/wallets/_components/wallet-history-view";

export function WalletTransactionsView() {
  const queryClient = useQueryClient();
  const { selectedWallet, wallets, walletsQuery } = useWalletSelection();
  const [view, setView] = React.useState<WalletHistoryView>(
    WalletHistoryView.TransactionsHistory,
  );

  const isRefreshing =
    useIsFetching({
      predicate: (query) =>
        query.queryKey[0] === authQueryKeys.all[0] ||
        query.queryKey[0] === walletQueryKeys.all[0],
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
            <RefreshCw
              className={isRefreshing ? "size-4 animate-spin" : "size-4"}
            />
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
      <AppTopbar />
      <div className="overflow-visible p-4 h-full">
        <Card className="flex h-full min-h-0 flex-1 flex-col shadow-[0_0_40px_8px_rgba(15,23,42,0.07)]">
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
