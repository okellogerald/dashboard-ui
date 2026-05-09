"use client";

import * as React from "react";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import {
  formatCurrencyWithCode,
  formatTransactionTimestamp,
} from "@/shared/lib/formatters";
import { useFlow, type FlowPropsMap, Flow } from "@/flows";
import type { WalletStatusCategory } from "@/shared/lib/wallet-view/types";

type Props = FlowPropsMap[Flow.TransactionDetails];

type DetailItem = {
  label: string;
  value: React.ReactNode;
};

function resolveText(value: string | null | undefined) {
  if (!value) {
    return "\u2014";
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : "\u2014";
}

function StatusBadge({
  category,
  value,
}: {
  category: WalletStatusCategory;
  value: string;
}) {
  const normalizedValue = value.trim().toLowerCase();

  if (normalizedValue === "pending_ack") {
    return <Badge className="bg-slate-500/12 text-slate-600">{value}</Badge>;
  }

  if (category === "success") {
    return <Badge className="bg-emerald-500/15 text-emerald-700">{value}</Badge>;
  }

  if (category === "pending") {
    return <Badge className="bg-amber-500/15 text-amber-700">{value}</Badge>;
  }

  return <Badge className="bg-rose-500/15 text-rose-700">{value}</Badge>;
}

function DetailGrid({ items }: { items: DetailItem[] }) {
  return (
    <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div className="space-y-1" key={item.label}>
          <p className="text-xs font-medium text-muted-foreground">
            {item.label}
          </p>
          <div className="text-sm text-foreground">{item.value}</div>
        </div>
      ))}
    </div>
  );
}

export default function TransactionDetailsFlow({
  transaction,
  walletCurrency,
}: Props) {
  const { closeFlow } = useFlow();
  const amountCurrency = walletCurrency ?? transaction.currency;

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Transaction Details</SheetTitle>
        <SheetDescription className="text-sm text-foreground">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-muted-foreground">Reference:</span>
            <CopyableValue
              className="-ml-1"
              value={transaction.reference}
              valueClassName="font-medium text-[0.8125rem]"
            />
          </div>
        </SheetDescription>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <section>
          <DetailGrid
            items={[
              {
                label: "ID",
                value: <CopyableValue value={transaction.id} valueClassName="text-xs" />,
              },
              {
                label: "System Date",
                value: formatTransactionTimestamp(transaction.systemDate),
              },
              {
                label: "Transaction Date",
                value: formatTransactionTimestamp(transaction.transactionDate),
              },
              { label: "MSISDN", value: resolveText(transaction.msisdn) },
              { label: "Channel", value: transaction.channel },
              {
                label: "Amount",
                value: formatCurrencyWithCode(
                  transaction.amount,
                  amountCurrency,
                ),
              },
              {
                label: "Status",
                value: (
                  <StatusBadge
                    category={transaction.statusCategory}
                    value={transaction.status}
                  />
                ),
              },
              {
                label: "Narration",
                value: resolveText(transaction.narration),
              },
            ]}
          />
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
