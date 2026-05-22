"use client";

import { ArrowLeftRight, Bookmark, Download, Info } from "lucide-react";

import { useWalletSelection } from "@/app/(dashboard)/wallets/_components/use-wallet-selection";
import { Button } from "@/shared/components/ui/button";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { Flow, useFlow } from "@/flows";
import { toast } from "sonner";

export function AppTopbar() {
  const { startFlow } = useFlow();
  const {
    defaultWalletId,
    selectWallet,
    selectedWallet,
    setDefaultWallet,
    wallets,
    walletsQuery,
  } = useWalletSelection();

  const canChangeWallet = wallets.length > 1;

  const isDefaultWallet = Boolean(
    selectedWallet && selectedWallet.id === defaultWalletId,
  );

  function handleChangeWallet() {
    startFlow(Flow.ChangeWallet, {
      defaultWalletId,
      onSelectWallet: selectWallet,
      selectedWalletId: selectedWallet?.id ?? null,
      wallets,
    });
  }

  function handleDownloadStatement() {
    if (!selectedWallet) {
      return;
    }

    startFlow(Flow.DownloadStatement, { wallet: selectedWallet });
  }

  function handleToggleDefaultWallet() {
    if (!selectedWallet) {
      return;
    }

    if (isDefaultWallet) {
      setDefaultWallet(null);
      toast.success(`${selectedWallet.accountName} removed as default wallet.`);
      return;
    }

    setDefaultWallet(selectedWallet.id);
    toast.success(`${selectedWallet.accountName} set as default wallet.`);
  }

  function handleViewInfo() {
    if (!selectedWallet) {
      return;
    }

    startFlow(Flow.WalletInfo, { wallet: selectedWallet });
  }

  return (
    <header className="sticky top-0 z-30 bg-white/95 pt-5 backdrop-blur supports-backdrop-filter:backdrop-blur">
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
            {selectedWallet ? (
              <Button
                aria-label={
                  isDefaultWallet
                    ? "Remove default wallet"
                    : "Set as default wallet"
                }
                aria-pressed={isDefaultWallet}
                className="size-6 rounded-md"
                onClick={handleToggleDefaultWallet}
                size="icon-xs"
                variant="ghost"
              >
                <Bookmark
                  className={
                    isDefaultWallet
                      ? "size-4 fill-primary text-primary"
                      : "size-4 text-muted-foreground"
                  }
                />
              </Button>
            ) : null}
          </div>
          <div className="flex gap-1.5">
            <p className="text-xs text-muted-foreground">Balance:</p>
            <p className="text-xs font-medium text-foreground">
              {selectedWallet ? selectedWallet.balance.label : "—"}
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center">
          {selectedWallet ? (
            <div className="flex gap-2 items-center">
              {canChangeWallet ? (
                <Button
                  onClick={handleChangeWallet}
                  size="sm"
                  variant="outline"
                >
                  <ArrowLeftRight className="size-4" />
                  Change Wallet
                </Button>
              ) : null}
              <Button
                onClick={handleDownloadStatement}
                size="sm"
                variant="default"
              >
                <Download className="size-4" />
                Download Statement
              </Button>
              <Button
                aria-label="View wallet information"
                onClick={handleViewInfo}
                variant="outline"
              >
                <Info className="size-4" />
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
