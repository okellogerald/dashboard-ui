"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import { format } from "date-fns";
import { Download, Loader2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { CollectionClient } from "@/domains/collection/client";
import {
  buildCollectionHistoryDownloadQuery,
  type CollectionHistoryFilters,
} from "@/domains/collection/history";
import { Button } from "@/shared/components/ui/button";
import { DateRangePicker } from "@/shared/components/ui/date-picker";
import { PanelSection } from "@/shared/components/ui/panel-section";
import { SheetBody, SheetFooter, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { Switch } from "@/shared/components/ui/switch";
import { TimeInput } from "@/shared/components/ui/time-input";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { UnauthorizedError } from "@/shared/lib/api";
import {
  inclusiveDayCount,
  parseDateInput,
  resolveHistoryDateRange,
  toDateInputValue,
} from "@/shared/lib/date/date";
import { useTimezone } from "@/shared/lib/date/timezone";

export type DownloadCollectionHistoryResult = {
  downloaded: true;
};

export interface DownloadCollectionHistoryLayoutProps {
  filters: CollectionHistoryFilters;
  onCancel?: () => void;
  onComplete?: (result: DownloadCollectionHistoryResult) => void;
  wallet: Wallet;
}

type DownloadRange = {
  endDate: string;
  endTime: string;
  includeTime: boolean;
  startDate: string;
  startTime: string;
};

function getDefaultRange(filters: CollectionHistoryFilters): DownloadRange {
  const resolved = resolveHistoryDateRange(filters.startDate, filters.endDate);
  return {
    endDate: toDateInputValue(resolved.end),
    endTime: filters.endTime ?? "23:59",
    includeTime: filters.includeTime,
    startDate: toDateInputValue(resolved.start),
    startTime: filters.startTime ?? "00:00",
  };
}

function getValidationMessage(range: DownloadRange) {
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

export function DownloadCollectionHistoryLayout({
  filters,
  onCancel,
  onComplete,
  wallet,
}: DownloadCollectionHistoryLayoutProps) {
  const [timezone] = useTimezone();
  const [range, setRange] = React.useState<DownloadRange>(() => getDefaultRange(filters));
  const [isPending, setIsPending] = React.useState(false);

  const validationMessage = getValidationMessage(range);

  const canEnableTime = Boolean(range.startDate) || Boolean(range.endDate);

  function toggleIncludeTime(next: boolean) {
    setRange((current) =>
      next ? { ...current, includeTime: true } : { ...current, includeTime: false },
    );
  }

  async function handleDownload() {
    if (validationMessage) {
      toast.error(validationMessage);
      return;
    }

    try {
      setIsPending(true);
      await CollectionClient.downloadCollectionHistory(
        buildCollectionHistoryDownloadQuery(wallet.id, filters, range, timezone),
        timezone,
      );

      toast.success("Collection history downloaded.");
      onComplete?.({ downloaded: true });
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return;
      }

      toast.error(error instanceof Error ? error.message : "Collection history download failed.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Download Collection History</SheetTitle>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <PanelSection title="Scope">
          <dl>
            <div className="flex items-center gap-4 py-1.5">
              <dt className="w-36 shrink-0 text-xs font-normal text-muted-foreground">Wallet</dt>
              <dd className="flex min-w-0 flex-1 items-center gap-2 text-sm font-medium text-foreground">
                <span className="truncate">{wallet.accountName}</span>
                <WalletTypeBadge wallet={wallet} />
              </dd>
            </div>
            <div className="flex items-center gap-4 py-1.5">
              <dt className="w-36 shrink-0 text-xs font-normal text-muted-foreground">Channel</dt>
              <dd className="min-w-0 flex-1 text-sm font-medium text-foreground">
                {filters.channel ?? "Any Channel"}
              </dd>
            </div>
            <div className="flex items-center gap-4 py-1.5">
              <dt className="w-36 shrink-0 text-xs font-normal text-muted-foreground">Status</dt>
              <dd className="min-w-0 flex-1 text-sm font-medium text-foreground">
                {filters.status ?? "Any Status"}
              </dd>
            </div>
            {filters.idIn.length || filters.id.trim() ? (
              <div className="flex items-center gap-4 py-1.5">
                <dt className="w-36 shrink-0 text-xs font-normal text-muted-foreground">ID</dt>
                <dd className="min-w-0 flex-1 text-sm font-medium text-foreground">
                  {filters.idIn.length
                    ? `${filters.idIn.length} ID${filters.idIn.length === 1 ? "" : "s"}`
                    : filters.id.trim()}
                </dd>
              </div>
            ) : null}
            {filters.msisdn.trim() ? (
              <div className="flex items-center gap-4 py-1.5">
                <dt className="w-36 shrink-0 text-xs font-normal text-muted-foreground">
                  Account Number
                </dt>
                <dd className="min-w-0 flex-1 text-sm font-medium text-foreground">
                  {filters.msisdn.trim()}
                </dd>
              </div>
            ) : null}
            {filters.referenceIn.length || filters.reference.trim() ? (
              <div className="flex items-center gap-4 py-1.5">
                <dt className="w-36 shrink-0 text-xs font-normal text-muted-foreground">
                  Partner Reference
                </dt>
                <dd className="min-w-0 flex-1 text-sm font-medium text-foreground">
                  {filters.referenceIn.length
                    ? `${filters.referenceIn.length} reference${filters.referenceIn.length === 1 ? "" : "s"}`
                    : filters.reference.trim()}
                </dd>
              </div>
            ) : null}
            {filters.partnerReference.trim() ? (
              <div className="flex items-center gap-4 py-1.5">
                <dt className="w-36 shrink-0 text-xs font-normal text-muted-foreground">
                  Channel Reference
                </dt>
                <dd className="min-w-0 flex-1 text-sm font-medium text-foreground">
                  {filters.partnerReference.trim()}
                </dd>
              </div>
            ) : null}
          </dl>
        </PanelSection>

        <PanelSection description="Up to 7 days per export." title="Export Range">
          <DateRangePicker
            helperText="A maximum of 7 days can be exported."
            onValueChange={(next) => {
              setRange((current) => ({
                ...current,
                endDate: next?.to ? format(next.to, "yyyy-MM-dd") : "",
                startDate: next?.from ? format(next.from, "yyyy-MM-dd") : "",
              }));
            }}
            value={
              range.startDate || range.endDate
                ? {
                    from: range.startDate
                      ? (parseDateInput(range.startDate) ?? undefined)
                      : undefined,
                    to: range.endDate ? (parseDateInput(range.endDate) ?? undefined) : undefined,
                  }
                : undefined
            }
          />

          <div className="mt-4 space-y-3 border-t border-border pt-4">
            <label
              className="flex items-center justify-between gap-3"
              htmlFor="download-collection-include-time"
            >
              <span className="space-y-0.5">
                <span className="block text-sm font-medium text-foreground">Include time</span>
                <span className="block text-xs text-muted-foreground">
                  {canEnableTime
                    ? "Narrow the export window by specific start and end times."
                    : "Pick a date range first to narrow by time."}
                </span>
              </span>
              <Switch
                checked={range.includeTime}
                disabled={!canEnableTime && !range.includeTime}
                id="download-collection-include-time"
                onCheckedChange={toggleIncludeTime}
              />
            </label>

            {range.includeTime && (
              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Start time</p>
                  <TimeInput
                    disabled={!range.startDate}
                    onChange={(next) => {
                      setRange((current) => ({ ...current, startTime: next }));
                    }}
                    value={range.startTime}
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">End time</p>
                  <TimeInput
                    disabled={!range.endDate}
                    onChange={(next) => {
                      setRange((current) => ({ ...current, endTime: next }));
                    }}
                    value={range.endTime}
                  />
                </div>
                <p className="ml-auto text-xs text-muted-foreground">Times in {timezone}</p>
              </div>
            )}
          </div>

          {validationMessage ? (
            <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
              {validationMessage}
            </p>
          ) : null}
        </PanelSection>
      </SheetBody>
      <SheetFooter>
        <Button onClick={onCancel} variant="ghost">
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
