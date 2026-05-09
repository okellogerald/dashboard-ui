"use client";

import * as React from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { CollectionClient } from "@/domains/collection/client";
import { DisbursementClient } from "@/domains/disbursement/client";
import type { WalletStatementRange } from "@/domains/wallet/types";
import {
  inclusiveDayCount,
  parseDateInput,
  resolveHistoryDateRange,
  toDateInputValue,
} from "@/shared/lib/date";
import { useFlow, type FlowPropsMap, Flow } from "@/flows";
import { UnauthorizedError } from "@/shared/lib/api";
import {
  buildCollectionHistoryDownloadQuery,
  buildDisbursementHistoryDownloadQuery,
  toWalletViewModel,
} from "@/shared/lib/wallet-view/presenters";

type Props = FlowPropsMap[Flow.DownloadHistory];

function getDefaultRange(filters: Props["filters"]): WalletStatementRange {
  const resolved = resolveHistoryDateRange(filters.startDate, filters.endDate);
  return {
    endDate: toDateInputValue(resolved.end),
    startDate: toDateInputValue(resolved.start),
  };
}

function getValidationMessage(range: WalletStatementRange) {
  const startDate = parseDateInput(range.startDate);
  const endDate = parseDateInput(range.endDate);

  if (!startDate || !endDate) {
    return "Choose a valid start and end date.";
  }

  if (startDate.getTime() > endDate.getTime()) {
    return "Start date cannot be after end date.";
  }

  if (inclusiveDayCount(startDate, endDate) > 7) {
    return "Date range cannot exceed 7 days.";
  }

  return null;
}

export default function DownloadHistoryFlow({ filters, kind, wallet }: Props) {
  const { closeFlow } = useFlow();
  const [range, setRange] = React.useState<WalletStatementRange>(() =>
    getDefaultRange(filters),
  );
  const [isPending, setIsPending] = React.useState(false);

  const validationMessage = getValidationMessage(range);
  const viewModel = toWalletViewModel(wallet);

  async function handleDownload() {
    if (validationMessage) {
      toast.error(validationMessage);
      return;
    }

    try {
      setIsPending(true);

      if (kind === "collection") {
        await CollectionClient.downloadCollectionHistory(
          buildCollectionHistoryDownloadQuery(wallet.id, filters, range),
        );
      } else {
        await DisbursementClient.downloadDisbursementHistory(
          buildDisbursementHistoryDownloadQuery(wallet.id, filters, range),
        );
      }

      toast.success("Transactions history downloaded.");
      closeFlow();
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Transactions history download failed.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Download Results</SheetTitle>
        <SheetDescription>
          Export the current transaction history filters for the selected wallet
          type.
        </SheetDescription>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Scope</h3>
          <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Wallet</p>
              <div className="text-sm text-foreground">{wallet.accountName}</div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Type</p>
              <div className="text-sm text-foreground">{viewModel.typeLabel}</div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Channel</p>
              <div className="text-sm text-foreground">
                {filters.channel.trim() || "Any Channel"}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Status</p>
              <div className="text-sm text-foreground">{filters.status}</div>
            </div>
            {filters.id.trim() ? (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Transaction ID</p>
                <div className="text-sm text-foreground">{filters.id.trim()}</div>
              </div>
            ) : null}
            {filters.reference.trim() ? (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Reference</p>
                <div className="text-sm text-foreground">{filters.reference.trim()}</div>
              </div>
            ) : null}
            {filters.msisdn.trim() ? (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">MSISDN</p>
                <div className="text-sm text-foreground">{filters.msisdn.trim()}</div>
              </div>
            ) : null}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Export Range</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Start Date</p>
              <Input
                className="h-10 bg-background"
                onChange={(event) => {
                  setRange((current) => ({
                    ...current,
                    startDate: event.target.value,
                  }));
                }}
                type="date"
                value={range.startDate}
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">End Date</p>
              <Input
                className="h-10 bg-background"
                onChange={(event) => {
                  setRange((current) => ({
                    ...current,
                    endDate: event.target.value,
                  }));
                }}
                type="date"
                value={range.endDate}
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            A maximum of 7 days can be exported. If the table had no date range,
            the last 7 days are preselected automatically.
          </p>
          {validationMessage ? (
            <p className="text-sm font-medium text-rose-600">
              {validationMessage}
            </p>
          ) : null}
        </section>
      </SheetBody>
      <SheetFooter>
        <Button onClick={closeFlow} variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={Boolean(validationMessage) || isPending}
          onClick={() => {
            void handleDownload();
          }}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          Download Results
        </Button>
      </SheetFooter>
    </div>
  );
}
