"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatCurrency, formatTransactionTimestamp } from "@/lib/formatters";
import { useFlow, type FlowPropsMap, Flow } from "@/lib/flows";
import type { WalletStatusCategory } from "@/features/wallet-view/types";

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

export default function TransactionDetailsFlow({ transaction }: Props) {
  const { closeFlow } = useFlow();

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Transaction Details</SheetTitle>
        <SheetDescription>
          Reference {resolveText(transaction.reference)}
        </SheetDescription>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Transaction
          </h3>
          <DetailGrid
            items={[
              {
                label: "ID",
                value: (
                  <span className="font-mono text-xs">{transaction.id}</span>
                ),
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
                label: "Reference",
                value: resolveText(transaction.reference),
              },
              {
                label: "Amount",
                value: formatCurrency(
                  transaction.amount,
                  transaction.currency,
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
