import type { ColumnDef } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Filter, Loader2 } from "lucide-react";
import * as React from "react";
import { WalletHistoryHeader } from "@/app/(dashboard)/wallets/_components/wallet-history-header";
import type { WalletHistoryView } from "@/app/(dashboard)/wallets/_components/wallet-history-view";
import type {
  DisbursementHistoryResult,
  DisbursementHistoryRow,
} from "@/domains/disbursement/history";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { CardContent } from "@/shared/components/ui/card";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import { DataTable } from "@/shared/components/ui/data-table";
import { PageSizeSelect } from "@/shared/components/ui/page-size-select";
import { formatCurrencyWithCode } from "@/shared/lib/formatters";
import { useFormatDateTime } from "@/shared/lib/timezone";

type DisbursementHistoryTableProps = {
  activeFilterCount: number;
  history: DisbursementHistoryResult;
  historyError: Error | null;
  isFetchingHistory: boolean;
  onClearFilters: () => void;
  onDownloadHistory: () => void;
  onLimitChange: (limit: number) => void;
  onOpenFilters: () => void;
  onOpenTransaction: (transaction: DisbursementHistoryRow) => void;
  onPageChange: (page: number) => void;
  onRefresh: () => void;
  onRetry: () => void;
  onViewChange: (view: WalletHistoryView) => void;
  view: WalletHistoryView;
  walletCurrency: string | null;
};

const DISBURSEMENT_HISTORY_COLUMN_CONTROLS_ID =
  "disbursement-history-column-controls";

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
    return (
      <Badge className="bg-emerald-500/15 text-emerald-700">{value}</Badge>
    );
  }

  if (category === "pending") {
    return <Badge className="bg-gray-500/15 text-gray-700">{value}</Badge>;
  }

  return <Badge className="bg-rose-500/15 text-rose-700">{value}</Badge>;
}

export function DisbursementHistoryTable({
  activeFilterCount,
  history,
  historyError,
  isFetchingHistory,
  onClearFilters,
  onDownloadHistory,
  onLimitChange,
  onOpenFilters,
  onOpenTransaction,
  onPageChange,
  onRefresh,
  onRetry,
  onViewChange,
  view,
  walletCurrency,
}: DisbursementHistoryTableProps) {
  const fmtDateTime = useFormatDateTime();
  const disbursementHistoryColumns = React.useMemo<
    ColumnDef<DisbursementHistoryRow, unknown>[]
  >(
    () => [
      {
        cell: ({ row }) => (history.page - 1) * history.limit + row.index + 1,
        header: "#",
        id: "rowNumber",
        maxSize: 88,
        meta: {
          align: "center",
          cellClassName: "tabular-nums text-muted-foreground",
          label: "#",
        },
        minSize: 72,
        size: 72,
      },
      {
        cell: ({ row }) => fmtDateTime(row.original.createdAt),
        header: "System Date".toUpperCase(),
        id: "createdAt",
        maxSize: 240,
        meta: { cellClassName: "text-[#6D759D]!", label: "System Date" },
        minSize: 176,
        size: 176,
      },
      {
        cell: ({ row }) => <CopyableValue compact value={row.original.id} />,
        header: "ID",
        id: "id",
        maxSize: 240,
        meta: { label: "ID" },
        minSize: 144,
        size: 160,
      },
      {
        cell: ({ row }) => (
          <StatusBadge
            category={row.original.statusCategory}
            value={row.original.statusCodeText}
          />
        ),
        header: "Status".toUpperCase(),
        id: "statusCodeText",
        maxSize: 240,
        meta: { label: "Status" },
        minSize: 176,
        size: 176,
      },
      {
        cell: ({ row }) => <TruncatedValue value={row.original.serviceCode} />,
        header: "Channel".toUpperCase(),
        id: "serviceCode",
        maxSize: 208,
        meta: { label: "Channel" },
        minSize: 176,
        size: 176,
      },
      {
        cell: ({ row }) => (
          <CopyableValue compact value={row.original.msisdn} />
        ),
        header: "Account Number".toUpperCase(),
        id: "msisdn",
        maxSize: 240,
        meta: { label: "Account Number" },
        minSize: 160,
        size: 160,
      },
      {
        cell: ({ row }) => (
          <TruncatedValue
            className="max-w-52"
            value={row.original.recipientNames}
          />
        ),
        header: "Payee Name".toUpperCase(),
        id: "recipientNames",
        maxSize: 208,
        meta: { label: "Payee Name" },
        minSize: 176,
        size: 192,
      },
      {
        cell: ({ row }) => (
          <CopyableValue compact value={row.original.transactionRef} />
        ),
        header: "Partner Reference".toUpperCase(),
        id: "transactionRef",
        maxSize: 260,
        meta: { label: "Partner Reference" },
        minSize: 176,
        size: 176,
      },
      {
        cell: ({ row }) => (
          <CopyableOptionalValue value={row.original.beepTransactionId} />
        ),
        header: "Channel Reference".toUpperCase(),
        id: "beepTransactionId",
        maxSize: 260,
        meta: { label: "Channel Reference" },
        minSize: 176,
        size: 176,
      },
      {
        cell: ({ row }) =>
          formatCurrencyWithCode(
            row.original.amount,
            walletCurrency ?? row.original.currencyCode,
          ),
        header: "Amount".toUpperCase(),
        id: "amount",
        maxSize: 220,
        meta: {
          align: "right",
          cellClassName: "font-bold",
          label: "Amount",
        },
        minSize: 128,
        size: 128,
      },
      {
        cell: ({ row }) =>
          formatCurrencyWithCode(
            row.original.serviceFee ?? 0,
            walletCurrency ?? row.original.currencyCode,
          ),
        header: "Service Fee".toUpperCase(),
        id: "serviceFee",
        maxSize: 220,
        meta: {
          align: "right",
          cellClassName: "font-medium",
          label: "Service Fee",
        },
        minSize: 128,
        size: 128,
      },
      {
        cell: ({ row }) => (
          <TruncatedValue className="max-w-72" value={row.original.narration} />
        ),
        header: "Narration".toUpperCase(),
        id: "narration",
        maxSize: 288,
        meta: { label: "Narration" },
        minSize: 224,
        size: 288,
      },
    ],
    [fmtDateTime, history.limit, history.page, walletCurrency],
  );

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
  const isInitialLoading = isFetchingHistory && !history.rows.length;
  const shouldShowState =
    isInitialLoading || Boolean(historyError) || !history.rows.length;

  return (
    <>
      <WalletHistoryHeader
        contextualControls={
          <>
            <span
              className="contents"
              id={DISBURSEMENT_HISTORY_COLUMN_CONTROLS_ID}
            />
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
          </>
        }
        downloadLabel="Download"
        isRefreshing={isFetchingHistory}
        onDownload={onDownloadHistory}
        onRefresh={onRefresh}
        onViewChange={onViewChange}
        subtitle="Transaction history for this wallet"
        view={view}
      />

      <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
        <div className="min-h-0 flex-1 overflow-hidden rounded-lg border">
          {shouldShowState ? (
            <div className="flex h-full min-h-72 items-center justify-center px-4 py-10 text-center">
              {isInitialLoading ? (
                <div className="inline-flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Loading transactions…
                </div>
              ) : historyError ? (
                <div className="flex flex-col items-center gap-2">
                  <p className="text-sm font-medium text-foreground">
                    Couldn&apos;t load transactions.
                  </p>
                  {historyError.message ? (
                    <p className="max-w-md text-xs text-muted-foreground">
                      {historyError.message}
                    </p>
                  ) : null}
                  <Button onClick={onRetry} size="sm" variant="outline">
                    Retry
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                    <Filter className="size-5 text-muted-foreground" />
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">
                      {activeFilterCount > 0
                        ? "No transactions match your filters."
                        : "No transactions on this wallet yet."}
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
              )}
            </div>
          ) : (
            <DataTable
              columnControlsId={DISBURSEMENT_HISTORY_COLUMN_CONTROLS_ID}
              columns={disbursementHistoryColumns}
              data={history.rows}
              getRowId={(transaction) => transaction.id}
              layoutVersion={2}
              onRowClick={onOpenTransaction}
              tableId="disbursement-history"
            />
          )}
        </div>

        <div className="flex shrink-0 flex-col gap-3 border-t pt-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <PageSizeSelect
              onValueChange={onLimitChange}
              value={history.limit}
            />
            <p className="text-sm text-muted-foreground">
              Showing {pageStart} to {pageEnd} of {history.matchingCount}{" "}
              entries
            </p>
          </div>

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
