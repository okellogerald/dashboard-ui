"use client";

import type { CollectionHistoryRow } from "@/domains/collection/history";
import { type DetailItem, DetailSection } from "@/flows/_shared/detail-section";
import { StatusBadge } from "@/shared/components/status-badge";
import { AmountValue } from "@/shared/components/ui/amount-value";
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
      value: <StatusBadge category={transaction.statusCategory}>{transaction.status}</StatusBadge>,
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
