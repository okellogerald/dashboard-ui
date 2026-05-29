"use client";

import * as React from "react";

import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { useFlow, type FlowPropsMap, Flow } from "@/flows";
import type { Wallet } from "@temboplus/tembo-dashboard";
import { toWalletViewModel } from "@/shared/lib/wallet-view/presenters";
import { Country } from "@temboplus/frontend-core";

type Props = FlowPropsMap[Flow.WalletInfo];

type DetailItem = {
  label: string;
  value: React.ReactNode;
};

function renderWalletInfoItems(wallet: Wallet): DetailItem[] {
  const viewModel = toWalletViewModel(wallet);
  const country = Country.fromCode(wallet.countryCode);
  const countryLabel = country
    ? `${country.flagEmoji} ${country.name}`
    : wallet.countryCode;

  return [
    { label: "Name", value: viewModel.wallet.accountName },
    { label: "Type", value: viewModel.typeLabel },
    {
      label: "Country",
      value: countryLabel,
    },
    {
      label: "Account Number",
      value: (
        <CopyableValue value={wallet.accountNo} valueClassName="text-xs" />
      ),
    },
    { label: "Currency", value: wallet.currency },
    {
      label: "Available Balance",
      value: wallet.balance.label,
    },
  ];
}

export default function WalletInfoFlow({ wallet }: Props) {
  const { closeFlow } = useFlow();

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Wallet Information</SheetTitle>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <section>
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
