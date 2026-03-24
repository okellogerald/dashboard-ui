"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatCurrency } from "@/lib/formatters";
import { useFlow, type FlowPropsMap, Flow } from "@/lib/flows";
import type { Wallet } from "@/lib/tembo-dashboard";
import { toWalletViewModel } from "@/features/wallet-view/presenters";

type Props = FlowPropsMap[Flow.WalletInfo];

type DetailItem = {
  label: string;
  value: React.ReactNode;
};

function renderWalletInfoItems(wallet: Wallet): DetailItem[] {
  const viewModel = toWalletViewModel(wallet);

  return [
    { label: "Account Name", value: wallet.accountName },
    { label: "Type", value: viewModel.typeLabel },
    {
      label: "Country",
      value: `${viewModel.flag} ${viewModel.country}`,
    },
    {
      label: "Account Number",
      value: (
        <span className="font-mono text-xs">{wallet.accountNo}</span>
      ),
    },
    { label: "Currency", value: wallet.currency },
    {
      label: "Available Balance",
      value: formatCurrency(
        wallet.balance.numericValue,
        wallet.currency,
      ),
    },
  ];
}

export default function WalletInfoFlow({ wallet }: Props) {
  const { closeFlow } = useFlow();

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Wallet Information</SheetTitle>
        <SheetDescription>{wallet.accountName}</SheetDescription>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Overview</h3>
          <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {renderWalletInfoItems(wallet).map((item) => (
              <div className="space-y-1" key={item.label}>
                <p className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </p>
                <div className="text-sm text-foreground">{item.value}</div>
              </div>
            ))}
          </div>
        </section>
      </SheetBody>
      <SheetFooter>
        <Button onClick={closeFlow} variant="outline">
          Close
        </Button>
      </SheetFooter>
    </div>
  );
}
