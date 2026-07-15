"use client";

import { Bank } from "@temboplus/frontend-core";
import type { Settlement } from "@temboplus/tembo-dashboard";
import { ACTION_SETTLEMENT_STATUS, SETTLEMENT_ACTION } from "@temboplus/tembo-dashboard";
import { Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import {
  getActionSettlementStatusMessage,
  getActionSuccessMessage,
} from "@/domains/settlement/messages";
import { SettlementMutations } from "@/domains/settlement/queries";
import { useWalletByAccountNo } from "@/domains/wallet/use-wallet-lookup";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { cn } from "@/shared/lib/utils";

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

/** Emphasized inline value inside the confirmation sentence. */
function Value({ children }: { children: React.ReactNode }) {
  return <span className="font-medium text-foreground">{children}</span>;
}

/** Builds a readable destination label, resolving the bank name when possible. */
function formatDestination(settlement: Settlement): string {
  const parts: string[] = [];

  if (settlement.bankAccountName) {
    parts.push(settlement.bankAccountName);
  }

  if (settlement.bankAccountNo) {
    parts.push(settlement.bankAccountNo);
  }

  const bank = settlement.bankCode ? Bank.fromBIC(settlement.bankCode) : undefined;
  if (bank) {
    parts.push(bank.shortName);
  }

  return parts.join(" · ");
}

export function ActionSettlementLayout({
  action,
  onCancel,
  onComplete,
  settlement,
}: ActionSettlementLayoutProps) {
  const actionMutation = SettlementMutations.useActionSettlement();
  const isApproval = action === SETTLEMENT_ACTION.APPROVED;
  const destination = formatDestination(settlement);
  const sourceWallet = useWalletByAccountNo(settlement.accountNo);
  const sourceLabel = sourceWallet
    ? `${sourceWallet.accountName} (${settlement.accountNo})`
    : settlement.accountNo;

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
      <AlertDialogHeader>
        <AlertDialogMedia
          className={cn(
            isApproval
              ? "bg-emerald-500/15 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
              : "bg-rose-500/15 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
          )}
        >
          {isApproval ? <Check /> : <X />}
        </AlertDialogMedia>
        <AlertDialogTitle>
          {isApproval ? "Approve settlement?" : "Reject settlement?"}
        </AlertDialogTitle>
        <AlertDialogDescription>
          {isApproval ? (
            <>
              This pays out <Value>{settlement.amount.label}</Value> from wallet{" "}
              <Value>{sourceLabel}</Value>
              {destination ? (
                <>
                  {" "}
                  to <Value>{destination}</Value>
                </>
              ) : null}
              . Once approved the payout is initiated and can&apos;t be undone.
            </>
          ) : (
            <>
              This rejects the <Value>{settlement.amount.label}</Value> settlement from wallet{" "}
              <Value>{sourceLabel}</Value>. No funds will move, and this can&apos;t be undone.
            </>
          )}
        </AlertDialogDescription>
      </AlertDialogHeader>

      <AlertDialogFooter>
        <AlertDialogCancel disabled={actionMutation.isPending} onClick={onCancel}>
          Cancel
        </AlertDialogCancel>
        <AlertDialogAction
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
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  );
}
