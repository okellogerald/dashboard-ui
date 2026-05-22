import * as React from "react";
import {
  CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Loader2,
  RotateCw,
} from "lucide-react";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { CardContent, CardHeader } from "@/shared/components/ui/card";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { formatCurrencyWithCode } from "@/shared/lib/formatters";
import { formatDateTimeLabel } from "@/shared/lib/date";
import { WalletHistoryViewSwitcher } from "@/app/(dashboard)/wallets/_components/wallet-history-view-switcher";
import type { WalletHistoryView } from "@/app/(dashboard)/wallets/_components/wallet-history-view";
import type { StatementEntry } from "@temboplus/tembo-dashboard";
import type { WalletStatementRange } from "@/domains/wallet/types";
import {
  PopoverContent,
  PopoverTrigger,
  Popover,
} from "@/shared/components/ui/popover";
import { DateRange } from "react-day-picker";
import { format, parseISO } from "date-fns";
import { Calendar } from "@/shared/components/ui/calendar";

type WalletStatementTableProps = {
  entries: StatementEntry[];
  isFetchingStatement: boolean;
  limit: number;
  onDownloadStatement: () => void;
  onEndDateChange: (value: string) => void;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onRetry: () => void;
  onStartDateChange: (value: string) => void;
  onViewChange: (view: WalletHistoryView) => void;
  page: number;
  range: WalletStatementRange;
  statementError: Error | null;
  totalCount: number;
  totalPages: number;
  view: WalletHistoryView;
  walletCurrency: string | null;
};

function getVisiblePageNumbers(currentPage: number, totalPages: number) {
  if (totalPages <= 0) {
    return [];
  }

  const maxButtons = 5;
  const halfWindow = Math.floor(maxButtons / 2);
  let start = Math.max(1, currentPage - halfWindow);
  const end = Math.min(totalPages, start + maxButtons - 1);

  if (end - start + 1 < maxButtons) {
    start = Math.max(1, end - maxButtons + 1);
  }

  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

function resolveText(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : "—";
}

function CopyableOptionalValue({
  value,
}: {
  value: string | null | undefined;
}) {
  const resolved = resolveText(value);

  if (resolved === "—") {
    return <span>{resolved}</span>;
  }

  return <CopyableValue className="" compact value={resolved} />;
}

function TruncatedValue({
  className = "max-w-48",
  value,
}: {
  className?: string;
  value: string | null | undefined;
}) {
  const resolved = resolveText(value);

  return (
    <span className={`block truncate ${className}`} title={resolved}>
      {resolved}
    </span>
  );
}

function FlowBadge({ value }: { value: "CR" | "DR" }) {
  if (value === "CR") {
    return <Badge className="bg-emerald-500/15 text-emerald-700">Credit</Badge>;
  }

  return <Badge className="bg-rose-500/15 text-rose-700">Debit</Badge>;
}

function formatDate(value: Date | null | undefined) {
  if (!value) {
    return "—";
  }

  return formatDateTimeLabel(value);
}

export function WalletStatementTable({
  entries,
  isFetchingStatement,
  limit,
  onDownloadStatement,
  onEndDateChange,
  onPageChange,
  onRefresh,
  onRetry,
  onStartDateChange,
  onViewChange,
  page,
  range,
  statementError,
  totalCount,
  totalPages,
  view,
  walletCurrency,
}: WalletStatementTableProps) {
  const isInitialLoading = isFetchingStatement && entries.length === 0;
  const shouldShowState =
    isInitialLoading || Boolean(statementError) || entries.length === 0;

  const pageStart = totalCount ? (page - 1) * limit + 1 : 0;
  const pageEnd = totalCount ? Math.min(page * limit, totalCount) : 0;
  const visiblePageNumbers = getVisiblePageNumbers(page, totalPages);

  const selectedDateRange: DateRange | undefined =
    range.startDate || range.endDate
      ? {
          from: range.startDate ? parseISO(range.startDate) : undefined,
          to: range.endDate ? parseISO(range.endDate) : undefined,
        }
      : undefined;

  const handleDateRangeChange = (date: DateRange | undefined) => {
    onStartDateChange(date?.from ? format(date.from, "yyyy-MM-dd") : "");
    onEndDateChange(date?.to ? format(date.to, "yyyy-MM-dd") : "");
  };

  return (
    <>
      <CardHeader className="flex shrink-0 flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <WalletHistoryViewSwitcher onValueChange={onViewChange} value={view} />

        <div className="flex flex-wrap items-end gap-2">
          <Popover>
            <PopoverTrigger
              render={
                <Button
                  id="statement-date-range"
                  variant="outline"
                  className="h-7 justify-start px-2 text-xs font-medium text-foreground bg-background/70"
                >
                  <CalendarIcon data-icon="inline-start" />

                  {selectedDateRange?.from ? (
                    selectedDateRange.to ? (
                      <>
                        {format(selectedDateRange.from, "LLL dd, y")} -{" "}
                        {format(selectedDateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(selectedDateRange.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick date range</span>
                  )}
                </Button>
              }
            />

            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="range"
                defaultMonth={selectedDateRange?.from}
                selected={selectedDateRange}
                onSelect={handleDateRangeChange}
                numberOfMonths={2}
                max={31}
                excludeDisabled
              />
              <p className="border-t px-3 py-2 text-xs text-muted-foreground">
                Select a range of up to 1 month.
              </p>
            </PopoverContent>
          </Popover>

          <Button onClick={onDownloadStatement} size="sm" variant="default">
            <Download className="size-4" />
            Download
          </Button>

          <Button
            disabled={isFetchingStatement}
            onClick={onRefresh}
            size="sm"
            variant="outline"
          >
            <RotateCw
              className={isFetchingStatement ? "size-4 animate-spin" : "size-4"}
            />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
        <div className="min-h-0 flex-1 overflow-hidden rounded-lg border">
          {shouldShowState ? (
            <div className="flex h-full min-h-72 items-center justify-center px-4 py-10 text-center">
              {isInitialLoading ? (
                <div className="inline-flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Loading wallet statement
                </div>
              ) : statementError ? (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-sm font-medium text-foreground">
                    Unable to load wallet statement
                  </p>
                  <p className="max-w-md text-xs text-muted-foreground">
                    {statementError.message ||
                      "An unexpected error occurred while loading the wallet statement."}
                  </p>
                  <Button onClick={onRetry} size="sm" variant="outline">
                    Retry
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                    <FileSpreadsheet className="size-5 text-muted-foreground" />
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      No statement entries found
                    </p>
                    <p className="text-xs text-muted-foreground">
                      There are no statement entries for the selected date
                      range.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full overflow-auto">
              <Table className="min-w-350 table-auto">
                <TableHeader className="sticky top-0 z-10 bg-surface shadow-[0_1px_0_rgba(15,23,42,0.06)]">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-14">#</TableHead>
                    <TableHead className="min-w-44">
                      {"Date".toUpperCase()}
                    </TableHead>
                    <TableHead className="min-w-24">
                      {"Type".toUpperCase()}
                    </TableHead>
                    <TableHead className="w-44">
                      {"Transaction Ref".toUpperCase()}
                    </TableHead>
                    <TableHead className="min-w-56 max-w-72">
                      {"Narration".toUpperCase()}
                    </TableHead>
                    <TableHead className="min-w-32 text-right">
                      {"Credit".toUpperCase()}
                    </TableHead>
                    <TableHead className="min-w-32 text-right">
                      {"Debit".toUpperCase()}
                    </TableHead>
                    <TableHead className="min-w-32 text-right">
                      {"Balance".toUpperCase()}
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {entries.map((entry, index) => {
                    const currency = walletCurrency ?? entry.currency ?? "TZS";
                    const credit = entry.amountCredited?.numericValue ?? null;
                    const debit = entry.amountDebited?.numericValue ?? null;

                    return (
                      <TableRow
                        className="even:bg-muted/30"
                        key={`${entry.tranRefNo ?? "row"}-${index}`}
                      >
                        <TableCell>
                          {(page - 1) * limit + index + 1}
                        </TableCell>
                        <TableCell className="text-[#6D759D]!">
                          {formatDate(entry.valueDate)}
                        </TableCell>
                        <TableCell>
                          <FlowBadge value={entry.debitOrCredit} />
                        </TableCell>
                        <TableCell>
                          <CopyableOptionalValue value={entry.tranRefNo} />
                        </TableCell>
                        <TableCell>
                          <TruncatedValue
                            className="max-w-72"
                            value={entry.narration}
                          />
                        </TableCell>
                        <TableCell className="text-right font-medium text-emerald-700">
                          {credit !== null
                            ? formatCurrencyWithCode(credit, currency)
                            : "—"}
                        </TableCell>
                        <TableCell className="text-right font-medium text-rose-700">
                          {debit !== null
                            ? formatCurrencyWithCode(debit, currency)
                            : "—"}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrencyWithCode(
                            entry.balance.numericValue,
                            currency,
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-3 border-t pt-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {pageStart} to {pageEnd} of {totalCount} entries
          </p>

          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                disabled={page <= 1}
                onClick={() => {
                  onPageChange(Math.max(1, page - 1));
                }}
                size="sm"
                variant="outline"
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>

              {visiblePageNumbers.map((pageNumber) => (
                <Button
                  className="min-w-10"
                  key={pageNumber}
                  onClick={() => {
                    onPageChange(pageNumber);
                  }}
                  size="sm"
                  variant={pageNumber === page ? "default" : "outline"}
                >
                  {pageNumber}
                </Button>
              ))}

              <Button
                disabled={page >= totalPages}
                onClick={() => {
                  onPageChange(Math.min(totalPages, page + 1));
                }}
                size="sm"
                variant="outline"
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </div>
      </CardContent>
    </>
  );
}
