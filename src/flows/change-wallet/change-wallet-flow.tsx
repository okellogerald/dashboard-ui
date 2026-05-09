"use client";

import * as React from "react";
import { Bookmark, Check } from "lucide-react";

import {
  SheetBody,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { toWalletViewModel } from "@/shared/lib/wallet-view/presenters";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { formatCurrency } from "@/shared/lib/formatters";
import { useFlow, type FlowPropsMap, Flow } from "@/flows";
import { cn } from "@/shared/lib/utils";

type Props = FlowPropsMap[Flow.ChangeWallet];

export default function ChangeWalletFlow({
  defaultWalletId,
  onSelectWallet,
  selectedWalletId,
  wallets,
}: Props) {
  const { closeFlow } = useFlow();

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Change Wallet</SheetTitle>
        <SheetDescription>
          Select a wallet to view its transactions.
        </SheetDescription>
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
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "border border-border",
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
                    {wallet.id === defaultWalletId ? (
                      <Bookmark className="size-4 fill-primary text-primary" />
                    ) : null}
                  </div>
                  <p
                    className="mt-0.5 truncate text-xs text-muted-foreground"
                    title={`${vm.country} · Available: ${wallet.currency} ${formatCurrency(wallet.balance.numericValue, wallet.currency)}`}
                  >
                    <span className="mr-1">{vm.flag}</span>
                    {vm.country} · Available:{" "}
                    {wallet.currency}{" "}
                    {formatCurrency(
                      wallet.balance.numericValue,
                      wallet.currency,
                    )}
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
