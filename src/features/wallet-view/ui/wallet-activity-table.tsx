import * as React from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Filter,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatTransactionTimestamp } from "@/lib/formatters";
import { getVisiblePageNumbers } from "@/features/wallet-view/ui/wallet-view-utils";
import type {
  WalletActivityResult,
  WalletActivityRow,
  WalletStatusCategory,
} from "@/features/wallet-view/types";

type WalletActivityTableProps = {
  activeFilterCount: number;
  activity: WalletActivityResult;
  activityError: Error | null;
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
    return <Badge className="bg-emerald-500/15 text-emerald-700">{value}</Badge>;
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

function formatCompactValue(value: string | null | undefined) {
  const resolved = resolveText(value);

  if (resolved === "—" || resolved.length <= 8) {
    return resolved;
  }

  return `${resolved.slice(0, 3)}...${resolved.slice(-3)}`;
}

function CopyableValue({ value }: { value: string | null | undefined }) {
  const [copied, setCopied] = React.useState(false);
  const resolved = resolveText(value);
  const displayValue = formatCompactValue(value);

  async function handleCopy(event: React.MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();

    if (resolved === "—") {
      return;
    }

    try {
      await navigator.clipboard.writeText(resolved);
      setCopied(true);
      toast.success("Copied to clipboard.");
      window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      toast.error("Unable to copy value.");
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="font-mono text-foreground" title={resolved}>
        {displayValue}
      </span>
      {resolved !== "—" ? (
        <Button
          aria-label={`Copy ${resolved}`}
          onClick={handleCopy}
          size="icon-xs"
          title="Copy value"
          variant="ghost"
        >
          {copied ? (
            <Check className="size-3 text-emerald-600" />
          ) : (
            <Copy className="size-3" />
          )}
        </Button>
      ) : null}
    </div>
  );
}

export function WalletActivityTable({
  activeFilterCount,
  activity,
  activityError,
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
  const visiblePageNumbers = getVisiblePageNumbers(activity.page, activity.totalPages);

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
            <RefreshCw className={isLoadingActivity ? "size-4 animate-spin" : "size-4"} />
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
            <Table className="min-w-[1080px] table-auto">
              <TableHeader className="sticky top-0 z-10 bg-muted/50 shadow-[0_1px_0_rgba(15,23,42,0.06)]">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-14">#</TableHead>
                  <TableHead className="min-w-44">System Date</TableHead>
                  <TableHead className="w-40">ID</TableHead>
                  <TableHead className="min-w-36">MSISDN</TableHead>
                  <TableHead className="min-w-40 max-w-48">Channel</TableHead>
                  <TableHead className="w-40">Reference</TableHead>
                  <TableHead className="min-w-32 text-right">Amount</TableHead>
                  <TableHead className="min-w-36">Status</TableHead>
                  <TableHead className="min-w-56 max-w-72">Narration</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingActivity ? (
                  <TableRow>
                    <TableCell className="py-10 text-center" colSpan={9}>
                      <div className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        Loading transactions
                      </div>
                    </TableCell>
                  </TableRow>
                ) : activityError ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell className="py-16 text-center" colSpan={9}>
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
                    <TableRow
                      className="cursor-pointer even:bg-muted/30"
                      key={transaction.id}
                      onClick={() => {
                        onOpenTransaction(transaction);
                      }}
                    >
                      <TableCell>
                        {(activity.page - 1) * activity.pageSize + index + 1}
                      </TableCell>
                      <TableCell className="text-sm">
                        {formatTransactionTimestamp(transaction.systemDate)}
                      </TableCell>
                      <TableCell>
                        <CopyableValue value={transaction.id} />
                      </TableCell>
                      <TableCell>{resolveText(transaction.msisdn)}</TableCell>
                      <TableCell>
                        <span
                          className="block max-w-48 truncate"
                          title={resolveText(transaction.channel)}
                        >
                          {resolveText(transaction.channel)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <CopyableValue value={transaction.reference} />
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(transaction.amount, transaction.currency)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          category={transaction.statusCategory}
                          value={transaction.status}
                        />
                      </TableCell>
                      <TableCell>
                        <span
                          className="block max-w-72 truncate"
                          title={resolveText(transaction.narration)}
                        >
                          {resolveText(transaction.narration)}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell className="py-16 text-center" colSpan={9}>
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
                          <Button onClick={onClearFilters} size="sm" variant="outline">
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
                  onPageChange(Math.min(activity.totalPages, activity.page + 1));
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
