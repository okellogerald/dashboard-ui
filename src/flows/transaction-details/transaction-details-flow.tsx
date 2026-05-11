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

export default function TransactionDetailsFlow({
  transaction,
  walletCurrency,
}: Props) {
  const { closeFlow } = useFlow();
  const amountCurrency = walletCurrency ?? transaction.currencyCode;
  const primaryReference =
    transaction.kind === "collection"
      ? transaction.reference
      : transaction.transactionRef;
  const statusValue =
    transaction.kind === "collection"
      ? transaction.status
      : transaction.statusCodeText;
  const commonItems: DetailItem[] = [
    {
      label: "id",
      value: <CopyableValue value={transaction.id} valueClassName="text-xs" />,
    },
    {
      label: "createdAt",
      value: formatTransactionTimestamp(transaction.createdAt),
    },
    {
      label: "transactionDate",
      value: formatTransactionTimestamp(transaction.transactionDate),
    },
    { label: "msisdn", value: <CopyableValue value={transaction.msisdn} /> },
    {
      label: "amount",
      value: formatCurrencyWithCode(transaction.amount, amountCurrency),
    },
    {
      label: "status",
      value: (
        <StatusBadge
          category={transaction.statusCategory}
          value={statusValue}
        />
      ),
    },
    {
      label: "narration",
      value: resolveText(transaction.narration),
    },
  ];

  const detailItems: DetailItem[] =
    transaction.kind === "collection"
      ? [
          ...commonItems,
          { label: "channel", value: transaction.channel },
          { label: "accountNo", value: transaction.accountNo },
          { label: "reference", value: <CopyableValue value={transaction.reference} /> },
          {
            label: "partnerReference",
            value: (
              <CopyableOptionalValue value={transaction.partnerReference} />
            ),
          },
          {
            label: "transactionId",
            value: <CopyableOptionalValue value={transaction.transactionId} />,
          },
          {
            label: "requestId",
            value: <CopyableOptionalValue value={transaction.requestId} />,
          },
          { label: "statusMessage", value: transaction.statusMessage },
        ]
      : [
          ...commonItems,
          { label: "serviceCode", value: transaction.serviceCode },
          {
            label: "statusCode",
            value: <CopyableValue value={transaction.statusCode} />,
          },
          {
            label: "statusDescription",
            value: transaction.statusDescription,
          },
          {
            label: "transactionRef",
            value: <CopyableValue value={transaction.transactionRef} />,
          },
          {
            label: "transactionId",
            value: <CopyableValue value={transaction.transactionId} />,
          },
          {
            label: "recipientNames",
            value: resolveText(transaction.recipientNames),
          },
          {
            label: "beepTransactionId",
            value: (
              <CopyableOptionalValue value={transaction.beepTransactionId} />
            ),
          },
          {
            label: "receiptNumber",
            value: <CopyableOptionalValue value={transaction.receiptNumber} />,
          },
        ];

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Transaction Details</SheetTitle>
        <SheetDescription className="text-sm text-foreground">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-muted-foreground">Reference:</span>
            <CopyableValue
              className="-ml-1"
              value={primaryReference}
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
