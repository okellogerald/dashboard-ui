"use client";

import * as React from "react";
import { Bookmark, Check } from "lucide-react";

import {
  SheetBody,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toWalletViewModel } from "@/features/wallet-view/presenters";
import { WalletTypeBadge } from "@/features/wallet-view/ui/wallet-type-badge";
import { useFlow, type FlowPropsMap, Flow } from "@/lib/flows";
import { cn } from "@/lib/utils";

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
                className="flex w-full items-center gap-3 px-1 py-3.5 text-left transition-colors hover:bg-muted/50"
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
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {wallet.accountName}
                    </p>
                    <WalletTypeBadge wallet={wallet} />
                    {wallet.id === defaultWalletId ? (
                      <Bookmark className="size-3 fill-muted-foreground text-muted-foreground" />
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    <span className="mr-1">{vm.flag}</span>
                    {vm.country} · {wallet.currency}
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
