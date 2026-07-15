"use client";

import type { Settlement } from "@temboplus/tembo-dashboard";
import { SETTLEMENT_ACTION } from "@temboplus/tembo-dashboard";
import { Check, X } from "lucide-react";
import type * as React from "react";
import { useState } from "react";
import { AuthQueries } from "@/domains/auth/queries";
import { canActionSettlement } from "@/domains/settlement/permissions";
import { useActionSettlement } from "@/flows/action-settlement";
import { SettlementStatusBadge } from "@/shared/components/settlement-status-badge";
import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import {
  DrawerBody,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/components/ui/drawer";
import { useFormatDateTimeWithSeconds } from "@/shared/lib/date/timezone";

export interface ViewSettlementDetailsLayoutProps {
  onClose?: () => void;
  settlement: Settlement;
}

type DetailItem = {
  label: string;
  value: React.ReactNode;
};

function resolveText(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : "—";
}

function CopyableOptionalValue({ value }: { value: string | null | undefined }) {
  const resolved = resolveText(value);

  if (resolved === "—") {
    return <span>{resolved}</span>;
  }

  return <CopyableValue compact={false} value={resolved} />;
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

export function ViewSettlementDetailsLayout({
  onClose,
  settlement: initialSettlement,
}: ViewSettlementDetailsLayoutProps) {
  const fmtDateTime = useFormatDateTimeWithSeconds();
  const sessionQuery = AuthQueries.useFetchSession();
  const actionSettlement = useActionSettlement();

  // Kept in local state so an approve/reject from this sheet refreshes the
  // displayed status without closing the sheet.
  const [settlement, setSettlement] = useState(initialSettlement);

  const canAction = canActionSettlement(sessionQuery.data);

  async function handleAction(action: SETTLEMENT_ACTION) {
    const result = await actionSettlement.start({ action, settlement });

    if (result?.settlement) {
      setSettlement(result.settlement);
    }
  }

  const detailItems: DetailItem[] = [
    {
      label: "ID",
      value: <CopyableValue compact={false} value={settlement.id} />,
    },
    {
      label: "Status",
      value: <SettlementStatusBadge status={settlement.status} />,
    },
    {
      label: "Amount",
      value: settlement.amount.label,
    },
    {
      label: "Source Wallet",
      value: <CopyableValue compact={false} value={settlement.accountNo} />,
    },
    { label: "Description", value: resolveText(settlement.description) },
    {
      label: "Created At",
      value: fmtDateTime(settlement.createdAt),
    },
    {
      label: "Initiated At",
      value: settlement.initiatedAt ? fmtDateTime(settlement.initiatedAt) : "—",
    },
    {
      label: "Actioned At",
      value: settlement.actionedAt ? fmtDateTime(settlement.actionedAt) : "—",
    },
  ];

  const bankItems: DetailItem[] = [
    { label: "Account Name", value: resolveText(settlement.bankAccountName) },
    {
      label: "Account Number",
      value: <CopyableOptionalValue value={settlement.bankAccountNo} />,
    },
    { label: "Bank", value: resolveText(settlement.bankCode) },
  ];

  const referenceItems: DetailItem[] = [
    {
      label: "Transaction ID",
      value: <CopyableOptionalValue value={settlement.transactionId} />,
    },
    {
      label: "Payout ID",
      value: <CopyableOptionalValue value={settlement.payoutId} />,
    },
  ];

  return (
    <div className="flex h-full flex-col">
      <DrawerHeader className="gap-1 border-b border-border/80 px-5 py-4">
        <DrawerTitle>Settlement Details</DrawerTitle>
        <DrawerDescription className="text-sm text-foreground">
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-muted-foreground">Reference:</span>
            <CopyableValue className="-ml-1" compact={false} value={settlement.id} />
          </div>
        </DrawerDescription>
      </DrawerHeader>
      <DrawerBody className="space-y-5">
        <section>
          <DetailList items={detailItems} />
        </section>
        <section>
          <p className="pb-1 text-xs font-medium tracking-wider text-muted-foreground">
            DESTINATION BANK ACCOUNT
          </p>
          <DetailList items={bankItems} />
        </section>
        <section>
          <p className="pb-1 text-xs font-medium tracking-wider text-muted-foreground">
            REFERENCES
          </p>
          <DetailList items={referenceItems} />
        </section>
      </DrawerBody>
      <DrawerFooter className="flex-row items-center justify-end gap-2 border-t border-border/80 bg-muted/40 px-5 py-4">
        <Button onClick={onClose} variant="outline">
          Close
        </Button>
        {settlement.isPending() ? (
          <>
            <Button
              className="text-rose-600 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-400"
              disabled={!canAction}
              onClick={() => {
                void handleAction(SETTLEMENT_ACTION.REJECTED);
              }}
              title={
                canAction ? "Reject settlement" : "Your role does not permit rejecting settlements"
              }
              variant="outline"
            >
              <X className="size-4" />
              Reject
            </Button>
            <Button
              disabled={!canAction}
              onClick={() => {
                void handleAction(SETTLEMENT_ACTION.APPROVED);
              }}
              title={
                canAction ? "Approve settlement" : "Your role does not permit approving settlements"
              }
            >
              <Check className="size-4" />
              Approve
            </Button>
          </>
        ) : null}
      </DrawerFooter>
    </div>
  );
}
