"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import { ArrowLeftRight, Download, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useChangeWallet } from "@/flows/change-wallet";
import { useDownloadStatement } from "@/flows/download-statement";
import { useViewWalletInfo } from "@/flows/view-wallet-info";
import { Button } from "@/shared/components/ui/button";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";

export function WalletTopbar({
  selectedWallet,
  wallets,
}: {
  selectedWallet: Wallet | null;
  wallets: Wallet[];
}) {
  const router = useRouter();
  const changeWallet = useChangeWallet();
  const downloadStatement = useDownloadStatement();
  const viewWalletInfo = useViewWalletInfo();

  const canChangeWallet = wallets.length > 1;

  async function handleChangeWallet() {
    const result = await changeWallet.start({
      selectedWalletId: selectedWallet?.id ?? null,
      wallets,
    });

    if (!result) {
      return;
    }

    const wallet = wallets.find((candidate) => candidate.id === result.walletId);

    if (wallet) {
      router.push(`/wallets/${encodeURIComponent(wallet.accountNo)}`);
    }
  }

  function handleDownloadStatement() {
    if (!selectedWallet) {
      return;
    }

    void downloadStatement.start({ wallet: selectedWallet });
  }

  function handleViewInfo() {
    if (!selectedWallet) {
      return;
    }

    void viewWalletInfo.start({ wallet: selectedWallet });
  }

  return (
    <header className="sticky top-0 z-30 bg-card/95 pt-5 backdrop-blur supports-backdrop-filter:backdrop-blur">
      <div className="flex h-14 items-center gap-4 px-4 sm:px-6">
        <div className="flex flex-col gap-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-sm font-semibold text-foreground">
              {selectedWallet?.accountName ?? "Wallet"}
            </h1>
            {selectedWallet ? <WalletTypeBadge wallet={selectedWallet} /> : null}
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
                  onClick={() => {
                    void handleChangeWallet();
                  }}
                  size="sm"
                  variant="outline"
                >
                  <ArrowLeftRight className="size-4" />
                  Change Wallet
                </Button>
              ) : null}
              <Button onClick={handleDownloadStatement} size="sm" variant="default">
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
