// biome-ignore-all lint/suspicious/noArrayIndexKey: Statement entries do not include a unique row ID, so the existing composite key is intentional.
import type { StatementEntry } from "@temboplus/tembo-dashboard";
import { format, parseISO } from "date-fns";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Loader2,
  RotateCw,
} from "lucide-react";
import type * as React from "react";
import type { DateRange } from "react-day-picker";
import type { WalletStatementRange } from "@/domains/wallet/types";
import { FlowBadge as StatusFlowBadge } from "@/shared/components/status-badge";
import { TableToolbar } from "@/shared/components/table-toolbar";
import { Button } from "@/shared/components/ui/button";
import { CardContent } from "@/shared/components/ui/card";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import { DateRangePicker } from "@/shared/components/ui/date-picker";
import { PageSizeSelect } from "@/shared/components/ui/page-size-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { useFormatDateTimeWithSeconds } from "@/shared/lib/date/timezone";
import { formatCurrencyWithCode } from "@/shared/lib/formatters";

type StatementTableProps = {
  entries: StatementEntry[];
  isDownloadDisabled: boolean;
  isFetchingStatement: boolean;
  limit: number;
  onDownloadStatement: () => void;
  onLimitChange: (limit: number) => void;
  onPageChange: (page: number) => void;
  onRangeChange: (range: WalletStatementRange) => void;
  onRefresh: () => void;
  onRetry: () => void;
  /** When true, no wallet is selected yet — prompt the user to pick one. */
  noWalletSelected?: boolean;
  /** Compact wallet filter rendered among the left-hand controls. */
  walletFilter?: React.ReactNode;
  page: number;
  range: WalletStatementRange;
  rangeError: string | null;
  statementError: Error | null;
  totalCount: number;
  totalPages: number;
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

function CopyableOptionalValue({ value }: { value: string | null | undefined }) {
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
  return value === "CR" ? (
    <StatusFlowBadge direction="credit">Credit</StatusFlowBadge>
  ) : (
    <StatusFlowBadge direction="debit">Debit</StatusFlowBadge>
  );
}

export function StatementTable({
  entries,
  isDownloadDisabled,
  isFetchingStatement,
  limit,
  onDownloadStatement,
  onLimitChange,
  onPageChange,
  onRangeChange,
  onRefresh,
  onRetry,
  noWalletSelected = false,
  walletFilter,
  page,
  range,
  rangeError,
  statementError,
  totalCount,
  totalPages,
  walletCurrency,
}: StatementTableProps) {
  const fmtDateTime = useFormatDateTimeWithSeconds();
  const formatDate = (value: Date | null | undefined) => (value ? fmtDateTime(value) : "—");

  const isInitialLoading = isFetchingStatement && entries.length === 0;
  const shouldShowState =
    noWalletSelected ||
    isInitialLoading ||
    Boolean(rangeError) ||
    Boolean(statementError) ||
    entries.length === 0;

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
    onRangeChange({
      endDate: date?.to ? format(date.to, "yyyy-MM-dd") : "",
      startDate: date?.from ? format(date.from, "yyyy-MM-dd") : "",
    });
  };

  return (
    <>
      <TableToolbar
        actions={
          <>
            <Button
              disabled={isDownloadDisabled}
              onClick={onDownloadStatement}
              size="sm"
              variant="outline"
            >
              <Download data-icon="inline-start" />
              Export
            </Button>
            <Button
              aria-label="Refresh statement"
              disabled={isFetchingStatement}
              onClick={onRefresh}
              size="sm"
              title="Refresh statement"
              variant="outline"
            >
              <RotateCw className={isFetchingStatement ? "animate-spin" : undefined} />
            </Button>
          </>
        }
        controls={
          <>
            {walletFilter}
            <DateRangePicker
              className="w-auto"
              helperText="Select a range of up to 1 month."
              id="statement-date-range"
              onValueChange={handleDateRangeChange}
              value={selectedDateRange}
              variant="outline"
            />
          </>
        }
      />

      <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
        <div className="min-h-0 flex-1 overflow-hidden rounded-lg border">
          {shouldShowState ? (
            <div className="flex h-full min-h-72 items-center justify-center px-4 py-10 text-center">
              {noWalletSelected ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                    <FileSpreadsheet className="size-5 text-muted-foreground" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">Select a wallet</p>
                    <p className="text-xs text-muted-foreground">
                      Choose a wallet to view its statement.
                    </p>
                  </div>
                </div>
              ) : rangeError ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-amber-500/15 dark:bg-amber-500/25">
                    <AlertTriangle className="size-5 text-amber-700 dark:text-amber-300" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">{rangeError}</p>
                    <p className="text-xs text-muted-foreground">
                      Pick a date range of up to 1 month to view the statement.
                    </p>
                  </div>
                </div>
              ) : isInitialLoading ? (
                <div className="inline-flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Loading statement…
                </div>
              ) : statementError ? (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-sm font-medium text-foreground">
                    Couldn&apos;t load statement.
                  </p>
                  {statementError.message ? (
                    <p className="max-w-md text-xs text-muted-foreground">
                      {statementError.message}
                    </p>
                  ) : null}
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
                      No statement entries for this range.
                    </p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Table className="min-w-350 table-auto" containerClassName="h-full">
              <TableHeader className="sticky top-0 z-10 bg-surface shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:bg-secondary dark:shadow-[0_1px_0_rgba(255,255,255,0.05)]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-18 text-center">#</TableHead>
                  <TableHead className="min-w-44">{"Date".toUpperCase()}</TableHead>
                  <TableHead className="min-w-24">{"Type".toUpperCase()}</TableHead>
                  <TableHead className="w-44">{"Transaction Ref".toUpperCase()}</TableHead>
                  <TableHead className="min-w-56 max-w-72">{"Narration".toUpperCase()}</TableHead>
                  <TableHead className="min-w-32 text-right">{"Credit".toUpperCase()}</TableHead>
                  <TableHead className="min-w-32 text-right">{"Debit".toUpperCase()}</TableHead>
                  <TableHead className="min-w-32 text-right">{"Balance".toUpperCase()}</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {entries.map((entry, index) => {
                  const currency = walletCurrency ?? entry.currency ?? "TZS";
                  const credit = entry.amountCredited?.numericValue ?? null;
                  const debit = entry.amountDebited?.numericValue ?? null;

                  return (
                    <TableRow key={`${entry.tranRefNo ?? "row"}-${index}`}>
                      <TableCell className="text-center tabular-nums">
                        {(page - 1) * limit + index + 1}
                      </TableCell>
                      <TableCell>{formatDate(entry.valueDate)}</TableCell>
                      <TableCell>
                        <FlowBadge value={entry.debitOrCredit} />
                      </TableCell>
                      <TableCell>
                        <CopyableOptionalValue value={entry.tranRefNo} />
                      </TableCell>
                      <TableCell>
                        <TruncatedValue className="max-w-72" value={entry.narration} />
                      </TableCell>
                      <TableCell className="text-right font-medium text-emerald-700 dark:text-emerald-400">
                        {credit !== null ? formatCurrencyWithCode(credit, currency) : "—"}
                      </TableCell>
                      <TableCell className="text-right font-medium text-rose-700 dark:text-rose-400">
                        {debit !== null ? formatCurrencyWithCode(debit, currency) : "—"}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrencyWithCode(entry.balance.numericValue, currency)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-3 border-t pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <PageSizeSelect onValueChange={onLimitChange} value={limit} />
            <p className="text-sm text-muted-foreground">
              Showing {pageStart} to {pageEnd} of {totalCount} entries
            </p>
          </div>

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
