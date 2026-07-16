"use client";

import type { CollectionHistoryRow } from "@/domains/collection/history";
import { type DetailItem, DetailSection } from "@/flows/_shared/detail-section";
import { AmountValue } from "@/shared/components/ui/amount-value";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import { SheetBody, SheetFooter, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { useFormatDateTimeWithSeconds } from "@/shared/lib/date/timezone";

export interface ViewCollectionDetailsLayoutProps {
  onClose?: () => void;
  transaction: CollectionHistoryRow;
  walletCurrency: string | null;
}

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
      <Badge className="bg-emerald-500/15 text-xs text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
        {value}
      </Badge>
    );
  }

  if (category === "pending") {
    return (
      <Badge className="bg-amber-500/15 text-xs text-amber-700 dark:bg-amber-500/20 dark:text-amber-300">
        {value}
      </Badge>
    );
  }

  return (
    <Badge className="bg-rose-500/15 text-xs text-rose-700 dark:bg-rose-500/20 dark:text-rose-300">
      {value}
    </Badge>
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
      label: "Partner Reference",
      value: (
        <CopyableValue compact={false} value={transaction.reference} valueClassName="font-medium" />
      ),
    },
    {
      label: "Status",
      value: <StatusBadge category={transaction.statusCategory} value={transaction.status} />,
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
      </SheetHeader>
      <SheetBody>
        <DetailSection items={detailItems} />
      </SheetBody>
      <SheetFooter>
        <Button onClick={onClose} variant="outline">
          Close
        </Button>
      </SheetFooter>
    </div>
  );
}
