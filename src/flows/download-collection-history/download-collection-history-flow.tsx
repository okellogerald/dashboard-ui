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
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { CollectionClient } from "@/domains/collection/client";
import { buildCollectionHistoryDownloadQuery } from "@/domains/collection/history";
import type { WalletStatementRange } from "@/domains/wallet/types";
import {
  inclusiveDayCount,
  parseDateInput,
  resolveHistoryDateRange,
  toDateInputValue,
} from "@/shared/lib/date";
import { Flow, useFlow, type FlowPropsMap } from "@/flows";
import { UnauthorizedError } from "@/shared/lib/api";

type Props = FlowPropsMap[Flow.DownloadCollectionHistory];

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

export default function DownloadCollectionHistoryFlow({
  filters,
  wallet,
}: Props) {
  const { closeFlow } = useFlow();
  const [range, setRange] = React.useState<WalletStatementRange>(() =>
    getDefaultRange(filters),
  );
  const [isPending, setIsPending] = React.useState(false);

  const validationMessage = getValidationMessage(range);

  async function handleDownload() {
    if (validationMessage) {
      toast.error(validationMessage);
      return;
    }

    try {
      setIsPending(true);
      await CollectionClient.downloadCollectionHistory(
        buildCollectionHistoryDownloadQuery(wallet.id, filters, range),
      );

      toast.success("Collection history downloaded.");
      closeFlow();
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Collection history download failed.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Download Collection History</SheetTitle>
        <SheetDescription>
          Export collection transactions for the selected wallet.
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
              <WalletTypeBadge wallet={wallet} />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Channel
              </p>
              <div className="text-sm text-foreground">
                {filters.channel ?? "Any Channel"}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Status
              </p>
              <div className="text-sm text-foreground">
                {filters.status ?? "Any Status"}
              </div>
            </div>
            {filters.idIn.length || filters.id.trim() ? (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">ID</p>
                <div className="text-sm text-foreground">
                  {filters.idIn.length
                    ? `${filters.idIn.length} ID${filters.idIn.length === 1 ? "" : "s"}`
                    : filters.id.trim()}
                </div>
              </div>
            ) : null}
            {filters.msisdn.trim() ? (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Account Number
                </p>
                <div className="text-sm text-foreground">
                  {filters.msisdn.trim()}
                </div>
              </div>
            ) : null}
            {filters.referenceIn.length || filters.reference.trim() ? (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Partner Reference
                </p>
                <div className="text-sm text-foreground">
                  {filters.referenceIn.length
                    ? `${filters.referenceIn.length} reference${filters.referenceIn.length === 1 ? "" : "s"}`
                    : filters.reference.trim()}
                </div>
              </div>
            ) : null}
            {filters.partnerReference.trim() ? (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Channel Reference
                </p>
                <div className="text-sm text-foreground">
                  {filters.partnerReference.trim()}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Export Range</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Start Date
              </p>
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
              <p className="text-xs font-medium text-muted-foreground">
                End Date
              </p>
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
