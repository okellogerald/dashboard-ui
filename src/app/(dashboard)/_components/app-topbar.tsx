"use client";

import {
  ArrowLeftRight,
  Bookmark,
  Download,
  EllipsisVertical,
  Info,
} from "lucide-react";

import { useWalletSelection } from "@/app/(dashboard)/wallets/_components/use-wallet-selection";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { Flow, useFlow } from "@/flows";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";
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

  const canSetDefault = Boolean(
    selectedWallet && selectedWallet.id !== defaultWalletId,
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

  function handleSetDefaultWallet() {
    if (!selectedWallet) {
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
            {selectedWallet?.id === defaultWalletId ? (
              <Bookmark className="size-4 fill-primary text-primary" />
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
            <div className="flex items-center">
              {canChangeWallet ? (
                <Button
                  className="rounded-r-none border-r-0"
                  onClick={handleChangeWallet}
                  size="sm"
                  variant="outline"
                >
                  <ArrowLeftRight className="size-4" />
                  Change Wallet
                </Button>
              ) : null}
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Wallet actions"
                  className={cn(
                    buttonVariants({ size: "sm", variant: "outline" }),
                    canChangeWallet ? "rounded-l-none px-2" : "px-2",
                  )}
                >
                  <EllipsisVertical className="size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={handleViewInfo}>
                    <Info className="size-4" />
                    View Info
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleDownloadStatement}>
                    <Download className="size-4" />
                    Download Statement
                  </DropdownMenuItem>
                  {canSetDefault ? (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleSetDefaultWallet}>
                        <Bookmark className="size-4" />
                        Set as Default
                      </DropdownMenuItem>
                    </>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
