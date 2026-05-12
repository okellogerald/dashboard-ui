"use client";

import { ArrowLeftRight } from "lucide-react";

import { useWalletSelection } from "@/app/(dashboard)/wallets/_components/use-wallet-selection";
import { Button } from "@/shared/components/ui/button";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { Flow, useFlow } from "@/flows";

export function AppTopbar() {
  const { startFlow } = useFlow();
  const {
    defaultWalletId,
    selectWallet,
    selectedWallet,
    wallets,
    walletsQuery,
  } = useWalletSelection();

  const canChangeWallet = wallets.length > 1;

  function handleChangeWallet() {
    startFlow(Flow.ChangeWallet, {
      defaultWalletId,
      onSelectWallet: selectWallet,
      selectedWalletId: selectedWallet?.id ?? null,
      wallets,
    });
  }

  return (
    <header className="sticky pt-7 top-0 z-30  bg-white/95 backdrop-blur supports-backdrop-filter:backdrop-blur">
      <div className="flex h-14 items-center gap-4 px-4 sm:px-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-foreground">
              {selectedWallet?.accountName ??
                (walletsQuery.isLoading ? "Loading wallet" : "Wallet")}
            </h1>
            {selectedWallet ? (
              <WalletTypeBadge wallet={selectedWallet} />
            ) : null}
          </div>
          <div className="flex gap-1.5">
            <p className="text-xs text-muted-foreground">Available Balance:</p>
            <p className="text-xs font-medium text-foreground">
              {selectedWallet ? selectedWallet.balance.label : "—"}
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center">
          {canChangeWallet ? (
            <Button onClick={handleChangeWallet} size="sm" variant="outline">
              <ArrowLeftRight className="size-4" />
              Change Wallet
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
