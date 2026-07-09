"use client";

import type * as React from "react";
import type { CollectionHistoryRow } from "@/domains/collection/history";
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
import { useFormatDateTimeWithSeconds } from "@/shared/lib/date/timezone";

export interface ViewCollectionDetailsLayoutProps {
  onClose?: () => void;
  transaction: CollectionHistoryRow;
  walletCurrency: string | null;
}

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
    return <span>{resolved}</span>;
  }

  return <CopyableValue compact={false} value={resolved} />;
}

function StatusBadge({
  category,
  value,
}: {
  category: CollectionHistoryRow["statusCategory"];
  value: string;
}) {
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
    <dl>
      {items.map((item) => (
        <div className="flex items-center gap-4 py-1.5" key={item.label}>
          <dt className="w-36 shrink-0 text-xs font-normal text-muted-foreground">{item.label}</dt>
          <dd className="min-w-0 flex-1 text-sm font-medium text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ViewCollectionDetailsLayout({
  onClose,
  transaction,
  walletCurrency,
}: ViewCollectionDetailsLayoutProps) {
  const fmtDateTime = useFormatDateTimeWithSeconds();
  const amountCurrency = walletCurrency ?? transaction.currencyCode;

  const detailItems: DetailItem[] = [
    {
      label: "ID",
      value: <CopyableValue compact={false} value={transaction.id} />,
    },
    {
      label: "Created At",
      value: fmtDateTime(transaction.createdAt),
    },
    {
      label: "Updated At",
      value: fmtDateTime(transaction.updatedAt),
    },
    {
      label: "Account Number",
      value: <CopyableValue compact={false} value={transaction.msisdn} />,
    },
    { label: "Channel", value: transaction.channel },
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
      value: <StatusBadge category={transaction.statusCategory} value={transaction.status} />,
    },
    {
      label: "Channel Reference",
      value: <CopyableOptionalValue value={transaction.partnerReference} />,
    },
    { label: "Payer Name", value: resolveText(transaction.payerName) },
    { label: "Narration", value: resolveText(transaction.narration) },
  ];

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Collection Details</SheetTitle>
        <SheetDescription className="text-sm text-foreground">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-muted-foreground">Partner Reference:</span>
            <CopyableValue
              className="-ml-1"
              compact={false}
              value={transaction.reference}
              valueClassName="font-medium"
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
        <Button onClick={onClose} variant="outline">
          Close
        </Button>
      </SheetFooter>
    </div>
  );
}
