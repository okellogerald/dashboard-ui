"use client";

import type * as React from "react";
import { type Flow, type FlowPropsMap, useFlow } from "@/flows";
import { AmountValue } from "@/shared/components/ui/amount-value";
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
import { useFormatDateTimeWithSeconds } from "@/shared/lib/timezone";

type Props = FlowPropsMap[Flow.DisbursementTransactionDetails];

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

function CopyableOptionalValue({ value }: { value: string | null | undefined }) {
  const resolved = resolveText(value);

  if (resolved === "\u2014") {
    return <span className="font-medium">{resolved}</span>;
  }

  return <CopyableValue value={resolved} valueClassName="font-medium text-xs" />;
}

function StatusBadge({
  category,
  value,
}: {
  category: Props["transaction"]["statusCategory"];
  value: string;
}) {
  const normalizedValue = value.trim().toLowerCase();

  if (normalizedValue === "pending_ack") {
    return (
      <Badge className="bg-slate-500/12 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300">
        {value}
      </Badge>
    );
  }

  if (category === "success") {
    return (
      <Badge className="bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
        {value}
      </Badge>
    );
  }

  if (category === "pending") {
    return (
      <Badge className="bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
        {value}
      </Badge>
    );
  }

  return (
    <Badge className="bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
      {value}
    </Badge>
  );
}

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

export default function DisbursementTransactionDetailsFlow({ transaction, walletCurrency }: Props) {
  const { closeFlow } = useFlow();
  const fmtDateTime = useFormatDateTimeWithSeconds();
  const amountCurrency = walletCurrency ?? transaction.currencyCode;

  const detailItems: DetailItem[] = [
    {
      label: "ID",
      value: <CopyableValue value={transaction.id} valueClassName="font-medium text-xs" />,
    },
    {
      label: "Created At",
      value: fmtDateTime(transaction.createdAt),
    },
    {
      label: "Updated At",
      value: transaction.updatedAt
        ? fmtDateTime(transaction.updatedAt)
        : resolveText(transaction.updatedAt),
    },
    { label: "Channel", value: transaction.serviceCode },
    {
      label: "Account Number",
      value: <CopyableValue value={transaction.msisdn} valueClassName="font-medium" />,
    },
    {
      label: "Payee Name",
      value: resolveText(transaction.recipientNames),
    },
    {
      label: "Amount",
      value: <AmountValue amount={transaction.amount} currency={amountCurrency} />,
    },
    {
      label: "Service Fee",
      value: <AmountValue amount={transaction.serviceFee} currency={amountCurrency} />,
    },
    {
      label: "Status",
      value: (
        <StatusBadge category={transaction.statusCategory} value={transaction.statusCodeText} />
      ),
    },
    {
      label: "Channel Reference",
      value: <CopyableOptionalValue value={transaction.beepTransactionId} />,
    },
    { label: "Narration", value: resolveText(transaction.narration) },
  ];

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Disbursement Details</SheetTitle>
        <SheetDescription className="text-sm text-foreground">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-muted-foreground">Partner Reference:</span>
            <CopyableValue
              className="-ml-1"
              value={transaction.transactionRef}
              valueClassName="font-medium text-[0.8125rem]"
            />
          </div>
        </SheetDescription>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <section>
          <DetailList items={detailItems} />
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
