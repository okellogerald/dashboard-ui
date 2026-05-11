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
import { getVisiblePageNumbers } from "@/app/(dashboard)/wallets/_components/wallet-view-utils";
import type {
  CollectionWalletActivityRow,
  DisbursementWalletActivityRow,
  WalletActivityResult,
  WalletActivityRow,
  WalletStatusCategory,
} from "@/shared/lib/wallet-view/types";

type WalletActivityTableProps = {
  activeFilterCount: number;
  activity: WalletActivityResult;
  activityError: Error | null;
  amountCurrency: string | null;
  canDownload: boolean;
  isLoadingActivity: boolean;
  onClearFilters: () => void;
  onDownloadHistory: () => void;
  onOpenFilters: () => void;
  onOpenTransaction: (transaction: WalletActivityRow) => void;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onRetry: () => void;
};

type WalletActivityColumn<Row extends WalletActivityRow> = {
  key: string;
  label: string;
  className?: string;
  headerClassName?: string;
  render: (
    row: Row,
    context: {
      amountCurrency: string | null;
      index: number;
      page: number;
      pageSize: number;
    },
  ) => React.ReactNode;
};

function StatusBadge({
  category,
  value,
}: {
  category: WalletStatusCategory;
  value: string;
}) {
  const normalizedValue = value.trim().toLowerCase();

  if (normalizedValue === "pending_ack") {
    return <Badge className="bg-slate-500/12 text-slate-600">{value}</Badge>;
  }

  if (category === "success") {
    return (
      <Badge className="bg-emerald-500/15 text-emerald-700">{value}</Badge>
    );
  }

  if (category === "pending") {
    return <Badge className="bg-amber-500/15 text-amber-700">{value}</Badge>;
  }

  return <Badge className="bg-rose-500/15 text-rose-700">{value}</Badge>;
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

const collectionActivityColumns: WalletActivityColumn<CollectionWalletActivityRow>[] =
  [
    {
      key: "rowNumber",
      label: "#",
      headerClassName: "w-14",
      render: (_row, { index, page, pageSize }) =>
        (page - 1) * pageSize + index + 1,
    },
    {
      key: "systemDate",
      label: "System Date",
      headerClassName: "min-w-44",
      className: "text-sm",
      render: (row) => formatTransactionTimestamp(row.systemDate),
    },
    {
      key: "id",
      label: "ID",
      headerClassName: "w-40",
      render: (row) => <CopyableValue compact value={row.id} />,
    },
    {
      key: "paymentReference",
      label: "Payment Reference",
      headerClassName: "w-40",
      render: (row) => (
        <CopyableOptionalValue value={row.paymentReference} />
      ),
    },
    {
      key: "status",
      label: "Status",
      headerClassName: "min-w-36",
      render: (row) => (
        <StatusBadge category={row.statusCategory} value={row.status} />
      ),
    },
    {
      key: "channel",
      label: "Channel",
      headerClassName: "min-w-40 max-w-48",
      render: (row) => <TruncatedValue value={row.channel} />,
    },
    {
      key: "channelReference",
      label: "Channel Reference",
      headerClassName: "w-40",
      render: (row) => (
        <CopyableOptionalValue value={row.channelReference} />
      ),
    },
    {
      key: "account",
      label: "Account",
      headerClassName: "min-w-36",
      render: (row) => resolveText(row.account),
    },
    {
      key: "amount",
      label: "Amount",
      headerClassName: "min-w-32 text-right",
      className: "text-right",
      render: (row, { amountCurrency }) =>
        formatCurrencyWithCode(row.amount, amountCurrency ?? row.currency),
    },
    {
      key: "narration",
      label: "Narration",
      headerClassName: "min-w-56 max-w-72",
      render: (row) => (
        <TruncatedValue className="max-w-72" value={row.narration} />
      ),
    },
  ];

const disbursementActivityColumns: WalletActivityColumn<DisbursementWalletActivityRow>[] =
  [
    {
      key: "rowNumber",
      label: "#",
      headerClassName: "w-14",
      render: (_row, { index, page, pageSize }) =>
        (page - 1) * pageSize + index + 1,
    },
    {
      key: "systemDate",
      label: "System Date",
      headerClassName: "min-w-44",
      className: "text-sm",
      render: (row) => formatTransactionTimestamp(row.systemDate),
    },
    {
      key: "id",
      label: "ID",
      headerClassName: "w-40",
      render: (row) => <CopyableValue compact value={row.id} />,
    },
    {
      key: "paymentReference",
      label: "Payment Reference",
      headerClassName: "w-40",
      render: (row) => (
        <CopyableOptionalValue value={row.paymentReference} />
      ),
    },
    {
      key: "status",
      label: "Status",
      headerClassName: "min-w-36",
      render: (row) => (
        <StatusBadge category={row.statusCategory} value={row.status} />
      ),
    },
    {
      key: "channel",
      label: "Channel",
      headerClassName: "min-w-40 max-w-48",
      render: (row) => <TruncatedValue value={row.channel} />,
    },
    {
      key: "channelReference",
      label: "Channel Reference",
      headerClassName: "w-44",
      render: (row) => (
        <CopyableOptionalValue value={row.channelReference} />
      ),
    },
    {
      key: "account",
      label: "Account",
      headerClassName: "min-w-36",
      render: (row) => resolveText(row.account),
    },
    {
      key: "recipientName",
      label: "Recipient Name",
      headerClassName: "min-w-44",
      render: (row) => (
        <TruncatedValue className="max-w-48" value={row.recipientName} />
      ),
    },
    {
      key: "amount",
      label: "Amount",
      headerClassName: "min-w-32 text-right",
      className: "text-right",
      render: (row, { amountCurrency }) =>
        formatCurrencyWithCode(row.amount, amountCurrency ?? row.currency),
    },
    {
      key: "narration",
      label: "Narration",
      headerClassName: "min-w-56 max-w-72",
      render: (row) => (
        <TruncatedValue className="max-w-72" value={row.narration} />
      ),
    },
  ];

function getActivityColumns(kind: WalletActivityResult["kind"]) {
  if (kind === "disbursement") {
    return disbursementActivityColumns;
  }

  return collectionActivityColumns;
}

function ActivityTableHeader({
  columns,
}: {
  columns: WalletActivityColumn<WalletActivityRow>[];
}) {
  return (
    <TableRow className="hover:bg-transparent">
      {columns.map((column) => (
        <TableHead key={column.key} className={column.headerClassName}>
          {column.label}
        </TableHead>
      ))}
    </TableRow>
  );
}

function ActivityTableDataRow({
  amountCurrency,
  columns,
  index,
  page,
  pageSize,
  transaction,
  onOpenTransaction,
}: {
  amountCurrency: string | null;
  columns: WalletActivityColumn<WalletActivityRow>[];
  index: number;
  page: number;
  pageSize: number;
  transaction: WalletActivityRow;
  onOpenTransaction: (transaction: WalletActivityRow) => void;
}) {
  return (
    <TableRow
      className="cursor-pointer even:bg-muted/30"
      onClick={() => {
        onOpenTransaction(transaction);
      }}
    >
      {columns.map((column) => (
        <TableCell key={column.key} className={column.className}>
          {column.render(transaction, {
            amountCurrency,
            index,
            page,
            pageSize,
          })}
        </TableCell>
      ))}
    </TableRow>
  );
}

export function WalletActivityTable({
  activeFilterCount,
  activity,
  activityError,
  amountCurrency,
  canDownload,
  isLoadingActivity,
  onClearFilters,
  onDownloadHistory,
  onOpenFilters,
  onOpenTransaction,
  onPageChange,
  onRefresh,
  onRetry,
}: WalletActivityTableProps) {
  const pageStart = activity.matchingCount
    ? (activity.page - 1) * activity.pageSize + 1
    : 0;

  const pageEnd = activity.matchingCount
    ? Math.min(activity.page * activity.pageSize, activity.matchingCount)
    : 0;

  const visiblePageNumbers = getVisiblePageNumbers(
    activity.page,
    activity.totalPages,
  );

  const columns = getActivityColumns(
    activity.kind,
  ) as WalletActivityColumn<WalletActivityRow>[];

  const minTableWidth =
    activity.kind === "disbursement" ? "min-w-[1320px]" : "min-w-[1180px]";

  return (
    <>
      <CardHeader className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-base">Transactions</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {activity.matchingCount} matching records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            disabled={isLoadingActivity}
            onClick={onRefresh}
            size="sm"
            variant="outline"
          >
            <RefreshCw
              className={isLoadingActivity ? "size-4 animate-spin" : "size-4"}
            />
            Refresh
          </Button>

          <Button
            disabled={!canDownload}
            onClick={onDownloadHistory}
            size="sm"
            variant="outline"
          >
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
            <Table className={`${minTableWidth} table-auto`}>
              <TableHeader className="sticky top-0 z-10 bg-muted/50 shadow-[0_1px_0_rgba(15,23,42,0.06)]">
                <ActivityTableHeader columns={columns} />
              </TableHeader>

              <TableBody>
                {isLoadingActivity ? (
                  <TableRow>
                    <TableCell
                      className="py-10 text-center"
                      colSpan={columns.length}
                    >
                      <div className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        Loading transactions
                      </div>
                    </TableCell>
                  </TableRow>
                ) : activityError ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      className="py-16 text-center"
                      colSpan={columns.length}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <p className="text-sm font-medium text-foreground">
                          Unable to load transactions
                        </p>
                        <p className="max-w-md text-xs text-muted-foreground">
                          {activityError.message ||
                            "An unexpected error occurred while loading wallet activity."}
                        </p>
                        <Button onClick={onRetry} size="sm" variant="outline">
                          Retry
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : activity.rows.length ? (
                  activity.rows.map((transaction, index) => (
                    <ActivityTableDataRow
                      amountCurrency={amountCurrency}
                      columns={columns}
                      index={index}
                      key={transaction.id}
                      page={activity.page}
                      pageSize={activity.pageSize}
                      transaction={transaction}
                      onOpenTransaction={onOpenTransaction}
                    />
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell
                      className="py-16 text-center"
                      colSpan={columns.length}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                          <Filter className="size-5 text-muted-foreground" />
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-medium text-foreground">
                            No transactions found
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {activeFilterCount > 0
                              ? "Try adjusting your filters to see more results."
                              : "There are no transactions for this wallet yet."}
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
            Showing {pageStart} to {pageEnd} of {activity.matchingCount} entries
          </p>

          {activity.totalPages > 1 ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                disabled={activity.page <= 1}
                onClick={() => {
                  onPageChange(Math.max(1, activity.page - 1));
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
                  variant={pageNumber === activity.page ? "default" : "outline"}
                >
                  {pageNumber}
                </Button>
              ))}

              <Button
                disabled={activity.page >= activity.totalPages}
                onClick={() => {
                  onPageChange(
                    Math.min(activity.totalPages, activity.page + 1),
                  );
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