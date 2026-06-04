"use client";

import { Country } from "@temboplus/frontend-core";
import type { Wallet } from "@temboplus/tembo-dashboard";
import type * as React from "react";
import { type Flow, type FlowPropsMap, useFlow } from "@/flows";
import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import { SheetBody, SheetFooter, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { toWalletViewModel } from "@/shared/lib/wallet-view/presenters";

type Props = FlowPropsMap[Flow.WalletInfo];

type DetailItem = {
  label: string;
  value: React.ReactNode;
};

function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <dl className="divide-y divide-border">
      {items.map((item) => (
        <div className="flex items-start gap-4 py-2.5" key={item.label}>
          <dt className="w-36 shrink-0 text-xs font-medium text-muted-foreground">{item.label}</dt>
          <dd className="min-w-0 flex-1 text-sm text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function renderWalletInfoItems(wallet: Wallet): DetailItem[] {
  const viewModel = toWalletViewModel(wallet);
  const country = Country.fromCode(wallet.countryCode);
  const countryLabel = country ? `${country.flagEmoji} ${country.name}` : wallet.countryCode;

  return [
    { label: "Name", value: viewModel.wallet.accountName },
    { label: "Type", value: viewModel.typeLabel },
    {
      label: "Country",
      value: countryLabel,
    },
    {
      label: "Account Number",
      value: <CopyableValue value={wallet.accountNo} valueClassName="font-medium text-xs" />,
    },
    { label: "Currency", value: wallet.currency },
    {
      label: "Available Balance",
      value: <span className="font-medium">{wallet.balance.label}</span>,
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
          <DetailList items={renderWalletInfoItems(wallet)} />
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
