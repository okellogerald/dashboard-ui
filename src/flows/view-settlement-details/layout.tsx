"use client";

import type { Settlement } from "@temboplus/tembo-dashboard";
import { SETTLEMENT_ACTION } from "@temboplus/tembo-dashboard";
import { Check, X } from "lucide-react";
import { useState } from "react";
import { AuthQueries } from "@/domains/auth/queries";
import { canActionSettlement } from "@/domains/settlement/permissions";
import { useWalletByAccountNo } from "@/domains/wallet/use-wallet-lookup";
import { type DetailItem, DetailSection } from "@/flows/_shared/detail-section";
import { SettlementBankAccountSection } from "@/flows/_shared/settlement-bank-account-section";
import { useActionSettlement } from "@/flows/action-settlement";
import { SettlementStatusBadge } from "@/shared/components/settlement-status-badge";
import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import { SheetBody, SheetFooter, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { useFormatDateTimeWithSeconds } from "@/shared/lib/date/timezone";

export interface ViewSettlementDetailsLayoutProps {
  onClose?: () => void;
  settlement: Settlement;
}

function resolveText(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : "—";
}

function settlementBankDescription(settlement: Settlement): string {
  if (settlement.isApproved()) {
    return "Settlement paid out to this account.";
  }

  if (settlement.isRejected()) {
    return "Settlement was rejected — no funds were paid out.";
  }

  return "Settlement will be paid out to this account.";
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
  const sourceWallet = useWalletByAccountNo(settlement.accountNo);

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
      value: (
        <div className="flex flex-col gap-0.5">
          <CopyableValue
            className={sourceWallet ? "text-xs text-muted-foreground" : undefined}
            compact={false}
            value={settlement.accountNo}
          />
        </div>
      ),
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

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Settlement Details</SheetTitle>
      </SheetHeader>
      <SheetBody className="flex flex-col gap-5">
        <DetailSection items={detailItems} />
        <SettlementBankAccountSection
          description={settlementBankDescription(settlement)}
          title="Settlement Bank Account"
        />
      </SheetBody>
      <SheetFooter>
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
      </SheetFooter>
    </div>
  );
}
