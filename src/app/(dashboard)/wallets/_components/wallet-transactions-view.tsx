"use client";

import * as React from "react";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw, WalletCards } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
} from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { authQueryKeys } from "@/domains/auth/queries";
import { walletQueryKeys } from "@/domains/wallet/queries";
import { getWalletKind } from "@/shared/lib/wallet-view/presenters";
import { CollectionTransactionHistory } from "@/app/(dashboard)/wallets/_components/collection-history/collection-transaction-history";
import { DisbursementTransactionHistory } from "@/app/(dashboard)/wallets/_components/disbursement-history/disbursement-transaction-history";
import { WalletInfoSection } from "@/app/(dashboard)/wallets/_components/wallet-info-section";
import { useWalletSelection } from "@/app/(dashboard)/wallets/_components/use-wallet-selection";
import { Flow, useFlow } from "@/flows";

export function WalletTransactionsView() {
  const queryClient = useQueryClient();
  const { startFlow } = useFlow();
  const {
    defaultWalletId,
    selectWallet,
    selectedWallet,
    setDefaultWallet,
    wallets,
    walletsQuery,
  } = useWalletSelection();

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

  function handleSelectWallet(walletId: string) {
    selectWallet(walletId);
  }

  function handleSetDefaultWallet() {
    if (!selectedWallet) {
      return;
    }

    setDefaultWallet(selectedWallet.id);
    toast.success(`${selectedWallet.accountName} set as default wallet.`);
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
      <Card className="flex min-h-0 flex-1 flex-col border border-border" style={{
        boxShadow: "shadow-[0_0_24px_rgba(0,0,0,0.5)]"
      }}>
        <WalletInfoSection
          defaultWalletId={defaultWalletId}
          onChangeWallet={() => {
            startFlow(Flow.ChangeWallet, {
              defaultWalletId,
              onSelectWallet: handleSelectWallet,
              selectedWalletId: selectedWallet?.id ?? null,
              wallets,
            });
          }}
          onDownloadStatement={() => {
            if (selectedWallet) {
              startFlow(Flow.DownloadStatement, {
                wallet: selectedWallet,
              });
            }
          }}
          onSetDefaultWallet={handleSetDefaultWallet}
          onViewInfo={() => {
            if (selectedWallet) {
              startFlow(Flow.WalletInfo, {
                wallet: selectedWallet,
              });
            }
          }}
          selectedWallet={selectedWallet}
          walletsCount={wallets.length}
        />
        <Separator className="shrink-0" />
        {selectedWallet ? (
          getWalletKind(selectedWallet) === "collection" ? (
            <CollectionTransactionHistory
              key={selectedWallet.id}
              wallet={selectedWallet}
            />
          ) : (
            <DisbursementTransactionHistory
              key={selectedWallet.id}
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
    </>
  );
}
