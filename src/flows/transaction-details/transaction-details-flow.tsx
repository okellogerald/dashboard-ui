"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { CollectionQueries } from "@/domains/collection/queries";
import { DisbursementQueries } from "@/domains/disbursement/queries";
import { formatCurrency, formatTransactionTimestamp } from "@/lib/formatters";
import { useFlow, type FlowPropsMap, Flow } from "@/lib/flows";
import type { Collection, Payout } from "@/lib/tembo-dashboard";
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

function renderCollectionDetailItems(collection: Collection): DetailItem[] {
  return [
    { label: "ID", value: <span className="font-mono text-xs">{collection.id}</span> },
    {
      label: "System Date",
      value: formatTransactionTimestamp(collection.createdAt.toISOString()),
    },
    {
      label: "Transaction Date",
      value: formatTransactionTimestamp(collection.transactionDate.toISOString()),
    },
    { label: "Status", value: resolveText(collection.status) },
    { label: "Status Message", value: resolveText(collection.statusMessage) },
    { label: "MSISDN", value: resolveText(collection.msisdn) },
    { label: "Channel", value: resolveText(collection.channel) },
    { label: "Reference", value: resolveText(collection.reference) },
    { label: "Partner Reference", value: resolveText(collection.partnerReference) },
    {
      label: "Amount",
      value: formatCurrency(collection.amount.numericValue, collection.currencyCode),
    },
    {
      label: "Posted Amount",
      value: collection.postedAmount
        ? formatCurrency(collection.postedAmount.numericValue, collection.currencyCode)
        : "\u2014",
    },
    {
      label: "Service Fee",
      value: collection.serviceFee
        ? formatCurrency(collection.serviceFee.numericValue, collection.currencyCode)
        : "\u2014",
    },
    { label: "Wallet ID", value: resolveText(collection.walletId) },
    { label: "Account Number", value: <span className="font-mono text-xs">{collection.accountNo}</span> },
    { label: "Transaction ID", value: resolveText(collection.transactionId) },
    { label: "Request ID", value: resolveText(collection.requestId) },
    {
      label: "Completed At",
      value: collection.completedAt
        ? formatTransactionTimestamp(collection.completedAt.toISOString())
        : "\u2014",
    },
    { label: "Narration", value: resolveText(collection.narration) },
    { label: "Notes", value: resolveText(collection.notes) },
  ];
}

function renderDisbursementDetailItems(payout: Payout): DetailItem[] {
  return [
    { label: "ID", value: <span className="font-mono text-xs">{payout.id}</span> },
    {
      label: "System Date",
      value: formatTransactionTimestamp(payout.createdAt.toISOString()),
    },
    {
      label: "Transaction Date",
      value: formatTransactionTimestamp(payout.transactionDate.toISOString()),
    },
    { label: "Status", value: resolveText(payout.statusCodeText) },
    { label: "Status Description", value: resolveText(payout.statusDescription) },
    { label: "MSISDN", value: resolveText(payout.msisdn) },
    { label: "Channel", value: resolveText(payout.serviceCode) },
    { label: "Reference", value: resolveText(payout.transactionRef) },
    { label: "Transaction ID", value: resolveText(payout.transactionId) },
    { label: "Request ID", value: resolveText(payout.requestId) },
    { label: "Recipient", value: resolveText(payout.recipientNames) },
    {
      label: "Amount",
      value: formatCurrency(payout.amount.numericValue, payout.currencyCode),
    },
    {
      label: "Posted Amount",
      value: payout.postedAmount
        ? formatCurrency(payout.postedAmount.numericValue, payout.currencyCode)
        : "\u2014",
    },
    {
      label: "Service Fee",
      value: payout.serviceFee
        ? formatCurrency(payout.serviceFee.numericValue, payout.currencyCode)
        : "\u2014",
    },
    { label: "Wallet ID", value: resolveText(payout.walletId) },
    { label: "External ID", value: resolveText(payout.externalId) },
    { label: "Receipt Number", value: resolveText(payout.receiptNumber) },
    { label: "Narration", value: resolveText(payout.narration) },
    { label: "Notes", value: resolveText(payout.notes) },
  ];
}

export default function TransactionDetailsFlow({ transaction }: Props) {
  const { closeFlow } = useFlow();

  const collectionDetailQuery = CollectionQueries.useFetchCollection(
    transaction.kind === "collection" ? transaction.id : null,
    { enabled: transaction.kind === "collection" },
  );

  const disbursementDetailQuery = DisbursementQueries.useFetchDisbursement(
    transaction.kind === "disbursement" ? transaction.id : null,
    { enabled: transaction.kind === "disbursement" },
  );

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
            Selected Transaction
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

        {transaction.kind === "collection" ? (
          collectionDetailQuery.isLoading ? (
            <div className="flex min-h-[12rem] items-center justify-center">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : collectionDetailQuery.isError ? (
            <p className="text-sm text-muted-foreground">
              {collectionDetailQuery.error.message}
            </p>
          ) : collectionDetailQuery.data ? (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground">
                Full Collection Details
              </h3>
              <DetailGrid
                items={renderCollectionDetailItems(collectionDetailQuery.data)}
              />
            </section>
          ) : null
        ) : null}

        {transaction.kind === "disbursement" ? (
          disbursementDetailQuery.isLoading ? (
            <div className="flex min-h-[12rem] items-center justify-center">
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : disbursementDetailQuery.isError ? (
            <p className="text-sm text-muted-foreground">
              {disbursementDetailQuery.error.message}
            </p>
          ) : disbursementDetailQuery.data ? (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground">
                Full Disbursement Details
              </h3>
              <DetailGrid
                items={renderDisbursementDetailItems(
                  disbursementDetailQuery.data,
                )}
              />
            </section>
          ) : null
        ) : null}
      </SheetBody>
      <SheetFooter>
        <Button onClick={closeFlow} variant="outline">
          Close
        </Button>
      </SheetFooter>
    </div>
  );
}
