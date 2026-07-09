"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import { Check } from "lucide-react";
import * as React from "react";
import { AmountValue } from "@/shared/components/ui/amount-value";
import { SheetBody, SheetDescription, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { cn } from "@/shared/lib/utils";
import { toWalletViewModel } from "@/shared/lib/wallet-view/presenters";

export type ChangeWalletResult = {
  walletId: string;
};

export interface ChangeWalletLayoutProps {
  onComplete?: (result: ChangeWalletResult) => void;
  selectedWalletId: string | null;
  wallets: Wallet[];
}

export function ChangeWalletLayout({
  onComplete,
  selectedWalletId,
  wallets,
}: ChangeWalletLayoutProps) {
  // Selection feedback shows immediately; completion is delayed briefly so the
  // user sees the check before the sheet closes.
  const [pendingWalletId, setPendingWalletId] = React.useState<string | null>(null);
  const activeWalletId = pendingWalletId ?? selectedWalletId;

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Change Wallet</SheetTitle>
        <SheetDescription>Select a wallet to view its transactions</SheetDescription>
      </SheetHeader>
      <SheetBody>
        <div className="divide-y divide-border">
          {wallets.map((wallet) => {
            const isActive = wallet.id === activeWalletId;
            const vm = toWalletViewModel(wallet);

            return (
              <button
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/50"
                key={wallet.id}
                onClick={() => {
                  setPendingWalletId(wallet.id);
                  window.setTimeout(() => {
                    onComplete?.({ walletId: wallet.id });
                  }, 400);
                }}
                type="button"
              >
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full",
                    isActive ? "bg-primary text-primary-foreground" : "border border-border",
                  )}
                >
                  {isActive ? <Check className="size-3" /> : null}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <p
                      className="min-w-0 flex-1 truncate text-sm font-medium text-foreground"
                      title={wallet.accountName}
                    >
                      {wallet.accountName}
                    </p>
                    <WalletTypeBadge wallet={wallet} />
                  </div>
                  <p
                    className="mt-0.5 truncate text-xs text-muted-foreground"
                    title={`${vm.country} · Available: ${wallet.balance.label}`}
                  >
                    {vm.country} · Available:{" "}
                    <AmountValue
                      amount={wallet.balance.numericValue}
                      className="text-xs text-muted-foreground"
                      currency={wallet.currency}
                    />
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </SheetBody>
    </div>
  );
}
