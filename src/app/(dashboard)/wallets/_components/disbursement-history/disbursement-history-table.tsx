import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import {
  formatCurrencyWithCode,
  formatTransactionTimestamp,
} from "@/shared/lib/formatters";
import type {
  DisbursementHistoryResult,
  DisbursementHistoryRow,
} from "@/domains/disbursement/history";

type DisbursementHistoryTableProps = {
  activeFilterCount: number;
  history: DisbursementHistoryResult;
  historyError: Error | null;
  isFetchingHistory: boolean;
  onClearFilters: () => void;
  onDownloadHistory: () => void;
  onOpenFilters: () => void;
  onOpenTransaction: (transaction: DisbursementHistoryRow) => void;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onRetry: () => void;
  walletCurrency: string | null;
};

type DisbursementHistoryColumn = {
  className?: string;
  headerClassName?: string;
  key: string;
  label: string;
  render: (
    row: DisbursementHistoryRow,
    context: {
      index: number;
      page: number;
      limit: number;
      walletCurrency: string | null;
    },
  ) => React.ReactNode;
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

  return <CopyableValue compact value={resolved} />;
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

function StatusBadge({
  category,
  value,
}: {
  category: DisbursementHistoryRow["statusCategory"];
  value: string;
}) {
  if (category === "success") {
    return <Badge className="bg-emerald-500/15 text-emerald-700">{value}</Badge>;
  }

  if (category === "pending") {
    return <Badge className="bg-gray-500/15 text-gray-700">{value}</Badge>;
  }

  return <Badge className="bg-rose-500/15 text-rose-700">{value}</Badge>;
}

const disbursementHistoryColumns: DisbursementHistoryColumn[] = [
  {
    headerClassName: "w-14",
    key: "rowNumber",
    label: "#",
    render: (_row, { index, limit, page }) => (page - 1) * limit + index + 1,
  },
  {
    className: "text-sm",
    headerClassName: "min-w-44",
    key: "createdAt",
    label: "System Date".toUpperCase(),
    render: (row) => formatTransactionTimestamp(row.createdAt),
  },
  {
    headerClassName: "w-40",
    key: "id",
    label: "ID",
    render: (row) => <CopyableValue compact value={row.id} />,
  },
  {
    headerClassName: "min-w-44",
    key: "statusCodeText",
    label: "Status".toUpperCase(),
    render: (row) => (
      <StatusBadge
        category={row.statusCategory}
        value={row.statusCodeText}
      />
    ),
  },
  {
    headerClassName: "min-w-44 max-w-52",
    key: "serviceCode",
    label: "Channel".toUpperCase(),
    render: (row) => <TruncatedValue value={row.serviceCode} />,
  },
  {
    headerClassName: "min-w-40",
    key: "msisdn",
    label: "Account Number".toUpperCase(),
    render: (row) => <CopyableValue compact value={row.msisdn} />,
  },
  {
    headerClassName: "min-w-44 max-w-52",
    key: "recipientNames",
    label: "Payee Name".toUpperCase(),
    render: (row) => (
      <TruncatedValue className="max-w-52" value={row.recipientNames} />
    ),
  },
  {
    headerClassName: "w-44",
    key: "transactionRef",
    label: "Partner Reference".toUpperCase(),
    render: (row) => <CopyableValue compact value={row.transactionRef} />,
  },
  {
    headerClassName: "w-44",
    key: "beepTransactionId",
    label: "Channel Reference".toUpperCase(),
    render: (row) => (
      <CopyableOptionalValue value={row.beepTransactionId} />
    ),
  },
  {
    className: "text-right",
    headerClassName: "min-w-32 text-right",
    key: "amount",
    label: "Amount".toUpperCase(),
    render: (row, { walletCurrency }) =>
      formatCurrencyWithCode(row.amount, walletCurrency ?? row.currencyCode),
  },
  {
    headerClassName: "min-w-56 max-w-72",
    key: "narration",
    label: "Narration".toUpperCase(),
    render: (row) => (
      <TruncatedValue className="max-w-72" value={row.narration} />
    ),
  },
];

export function DisbursementHistoryTable({
  activeFilterCount,
  history,
  historyError,
  isFetchingHistory,
  onClearFilters,
  onDownloadHistory,
  onOpenFilters,
  onOpenTransaction,
  onPageChange,
  onRefresh,
  onRetry,
  walletCurrency,
}: DisbursementHistoryTableProps) {
  const pageStart = history.matchingCount
    ? (history.page - 1) * history.limit + 1
    : 0;

  const pageEnd = history.matchingCount
    ? Math.min(history.page * history.limit, history.matchingCount)
    : 0;

  const visiblePageNumbers = getVisiblePageNumbers(
    history.page,
    history.totalPages,
  );

  return (
    <>
      <CardHeader className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-base">Transaction History</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {history.matchingCount} matching records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            disabled={isFetchingHistory}
            onClick={onRefresh}
            size="sm"
            variant="outline"
          >
            <RefreshCw
              className={isFetchingHistory ? "size-4 animate-spin" : "size-4"}
            />
            Refresh
          </Button>

          <Button onClick={onDownloadHistory} size="sm" variant="outline">
            <Download className="size-4" />
            Download
          </Button>

          <Button onClick={onOpenFilters} size="sm" variant="outline">
            <Filter className="size-4" />
            Filters
            {activeFilterCount ? (
              <Badge
                className="ml-1 border-primary/20 bg-primary/10 text-primary"
                variant="outline"
              >
                {activeFilterCount}
              </Badge>
            ) : null}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
        <div className="min-h-0 flex-1 overflow-hidden rounded-lg border">
          <div className="h-full overflow-y-auto">
            <Table className="min-w-[1760px] table-auto">
              <TableHeader className="sticky top-0 z-10 bg-muted/50 shadow-[0_1px_0_rgba(15,23,42,0.06)]">
                <TableRow className="hover:bg-transparent">
                  {disbursementHistoryColumns.map((column) => (
                    <TableHead
                      className={column.headerClassName}
                      key={column.key}
                    >
                      {column.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {isFetchingHistory && !history.rows.length ? (
                  <TableRow>
                    <TableCell
                      className="py-10 text-center"
                      colSpan={disbursementHistoryColumns.length}
                    >
                      <div className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        Loading disbursement transactions
                      </div>
                    </TableCell>
                  </TableRow>
                ) : historyError ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      className="py-16 text-center"
                      colSpan={disbursementHistoryColumns.length}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-sm font-medium text-foreground">
                          Unable to load disbursement transactions
                        </p>
                        <p className="max-w-md text-xs text-muted-foreground">
                          {historyError.message ||
                            "An unexpected error occurred while loading disbursement history."}
                        </p>
                        <Button onClick={onRetry} size="sm" variant="outline">
                          Retry
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : history.rows.length ? (
                  history.rows.map((transaction, index) => (
                    <TableRow
                      className="cursor-pointer even:bg-muted/30"
                      key={transaction.id}
                      onClick={() => {
                        onOpenTransaction(transaction);
                      }}
                    >
                      {disbursementHistoryColumns.map((column) => (
                        <TableCell
                          className={column.className}
                          key={column.key}
                        >
                          {column.render(transaction, {
                            index,
                            limit: history.limit,
                            page: history.page,
                            walletCurrency,
                          })}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      className="py-16 text-center"
                      colSpan={disbursementHistoryColumns.length}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                          <Filter className="size-5 text-muted-foreground" />
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">
                            No disbursement transactions found
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {activeFilterCount > 0
                              ? "Try adjusting disbursement filters to see more results."
                              : "There are no disbursement transactions for this wallet yet."}
                          </p>
                        </div>

                        {activeFilterCount > 0 ? (
                          <Button
                            onClick={onClearFilters}
                            size="sm"
                            variant="outline"
                          >
                            Clear filters
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-3 border-t pt-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {pageStart} to {pageEnd} of {history.matchingCount} entries
          </p>

          {history.totalPages > 1 ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                disabled={history.page <= 1}
                onClick={() => {
                  onPageChange(Math.max(1, history.page - 1));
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
                  variant={pageNumber === history.page ? "default" : "outline"}
                >
                  {pageNumber}
                </Button>
              ))}

              <Button
                disabled={history.page >= history.totalPages}
                onClick={() => {
                  onPageChange(Math.min(history.totalPages, history.page + 1));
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
