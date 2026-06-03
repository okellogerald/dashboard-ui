"use client";

import { Check } from "lucide-react";
import { type Flow, type FlowPropsMap, useFlow } from "@/flows";
import { AmountValue } from "@/shared/components/ui/amount-value";
import { SheetBody, SheetDescription, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { cn } from "@/shared/lib/utils";
import { toWalletViewModel } from "@/shared/lib/wallet-view/presenters";

type Props = FlowPropsMap[Flow.ChangeWallet];

export default function ChangeWalletFlow({ onSelectWallet, selectedWalletId, wallets }: Props) {
  const { closeFlow } = useFlow();

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Change Wallet</SheetTitle>
        <SheetDescription>Select a wallet to view its transactions</SheetDescription>
      </SheetHeader>
      <SheetBody>
        <div className="divide-y divide-border">
          {wallets.map((wallet) => {
            const isActive = wallet.id === selectedWalletId;
            const vm = toWalletViewModel(wallet);

            return (
              <button
                className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/50"
                key={wallet.id}
                onClick={() => {
                  onSelectWallet(wallet.id);
                  window.setTimeout(() => {
                    closeFlow();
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
