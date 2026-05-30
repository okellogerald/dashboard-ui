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
import { formatCurrencyWithCode } from "@/shared/lib/formatters";
import { useFormatDateTime } from "@/shared/lib/timezone";
import { Flow, useFlow, type FlowPropsMap } from "@/flows";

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

function CopyableOptionalValue({
  value,
}: {
  value: string | null | undefined;
}) {
  const resolved = resolveText(value);

  if (resolved === "\u2014") {
    return <span>{resolved}</span>;
  }

  return <CopyableValue value={resolved} valueClassName="text-xs" />;
}

function OptionalAmount({
  currency,
  value,
}: {
  currency: string;
  value: number | null;
}) {
  if (value === null) {
    return <span>{"\u2014"}</span>;
  }

  return formatCurrencyWithCode(value, currency);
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

export default function DisbursementTransactionDetailsFlow({
  transaction,
  walletCurrency,
}: Props) {
  const { closeFlow } = useFlow();
  const fmtDateTime = useFormatDateTime();
  const amountCurrency = walletCurrency ?? transaction.currencyCode;

  const detailItems: DetailItem[] = [
    {
      label: "ID",
      value: <CopyableValue value={transaction.id} valueClassName="text-xs" />,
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
    { label: "Account Number", value: <CopyableValue value={transaction.msisdn} /> },
    {
      label: "Payee Name",
      value: resolveText(transaction.recipientNames),
    },
    {
      label: "Amount",
      value: formatCurrencyWithCode(transaction.amount, amountCurrency),
    },
    {
      label: "Service Fee",
      value: (
        <OptionalAmount currency={amountCurrency} value={transaction.serviceFee} />
      ),
    },
    {
      label: "Status",
      value: (
        <StatusBadge
          category={transaction.statusCategory}
          value={transaction.statusCodeText}
        />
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
          <DetailGrid items={detailItems} />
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
