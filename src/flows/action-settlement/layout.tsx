"use client";

import type { Settlement } from "@temboplus/tembo-dashboard";
import { ACTION_SETTLEMENT_STATUS, SETTLEMENT_ACTION } from "@temboplus/tembo-dashboard";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import {
  getActionSettlementStatusMessage,
  getActionSuccessMessage,
} from "@/domains/settlement/messages";
import { SettlementMutations } from "@/domains/settlement/queries";
import { Button } from "@/shared/components/ui/button";
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

export type ActionSettlementFlowResult = {
  /** The settlement in its post-action state (when the API returned it). */
  settlement: Settlement | null;
};

export interface ActionSettlementLayoutProps {
  action: SETTLEMENT_ACTION;
  onCancel?: () => void;
  onComplete?: (result: ActionSettlementFlowResult) => void;
  settlement: Settlement;
}

function SummaryRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex items-center gap-4 py-1">
      <span className="w-32 shrink-0 text-xs font-normal text-muted-foreground">{label}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
        {value || "—"}
      </span>
    </div>
  );
}

export function ActionSettlementLayout({
  action,
  onCancel,
  onComplete,
  settlement,
}: ActionSettlementLayoutProps) {
  const actionMutation = SettlementMutations.useActionSettlement();
  const isApproval = action === SETTLEMENT_ACTION.APPROVED;

  async function handleConfirm() {
    if (actionMutation.isPending) {
      return;
    }

    try {
      const result = await actionMutation.mutateAsync({ action, id: settlement.id });

      if (result.status === ACTION_SETTLEMENT_STATUS.SUCCESS) {
        toast.success(getActionSuccessMessage(action));
        onComplete?.({ settlement: result.settlement ?? null });
        return;
      }

      toast.error(getActionSettlementStatusMessage(result.status));

      // The settlement is no longer pending — retrying can't succeed, so
      // close the dialog. The mutation hook already refreshed the list.
      if (result.status === ACTION_SETTLEMENT_STATUS.INVALID_STATE) {
        onCancel?.();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Settlement update failed.");
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{isApproval ? "Approve Settlement" : "Reject Settlement"}</DialogTitle>
        <DialogDescription>
          {isApproval
            ? "The settlement will be paid out to the bank account below."
            : "The settlement will be rejected and no funds will move."}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <div className="rounded-md bg-muted/50 px-3 py-2">
          <SummaryRow label="Amount" value={settlement.amount.label} />
          <SummaryRow label="Source Wallet" value={settlement.accountNo} />
          <SummaryRow label="Description" value={settlement.description} />
        </div>

        {isApproval ? (
          <div className="rounded-md border border-border px-3 py-2">
            <p className="pb-1 text-xs font-medium tracking-wider text-muted-foreground">
              DESTINATION BANK ACCOUNT
            </p>
            <SummaryRow label="Account Name" value={settlement.bankAccountName} />
            <SummaryRow label="Account Number" value={settlement.bankAccountNo} />
            <SummaryRow label="Bank" value={settlement.bankCode} />
          </div>
        ) : null}
      </div>

      <DialogFooter>
        <Button disabled={actionMutation.isPending} onClick={onCancel} variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={actionMutation.isPending}
          onClick={() => {
            void handleConfirm();
          }}
          variant={isApproval ? "default" : "destructive"}
        >
          {actionMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : isApproval ? (
            <Check className="size-4" />
          ) : (
            <X className="size-4" />
          )}
          {isApproval ? "Approve" : "Reject"}
        </Button>
      </DialogFooter>
    </>
  );
}
