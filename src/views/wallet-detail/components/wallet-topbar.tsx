"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import { ArrowLeftRight, Download, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useChangeWallet } from "@/flows/change-wallet";
import { useDownloadStatement } from "@/flows/download-statement";
import { useViewWalletInfo } from "@/flows/view-wallet-info";
import { PageTopbar } from "@/shared/components/page-topbar";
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
    <PageTopbar
      actions={
        selectedWallet ? (
          <>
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
          </>
        ) : undefined
      }
      meta={
        <>
          <span>Balance:</span>
          <span className="font-medium text-foreground">
            {selectedWallet ? selectedWallet.balance.label : "—"}
          </span>
        </>
      }
      title={selectedWallet?.accountName ?? "Wallet"}
      titleAccessory={
        selectedWallet ? (
          <>
            <WalletTypeBadge wallet={selectedWallet} />
            <Button
              aria-label="View wallet information"
              className="text-muted-foreground hover:text-foreground"
              onClick={handleViewInfo}
              size="icon-sm"
              title="View wallet information"
              variant="ghost"
            >
              <Info className="size-4" />
            </Button>
          </>
        ) : undefined
      }
    />
  );
}
