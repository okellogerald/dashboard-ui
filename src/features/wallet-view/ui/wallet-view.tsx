"use client";

import * as React from "react";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  EllipsisVertical,
  Filter,
  Info,
  Loader2,
  RefreshCw,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { collectionQueryKeys } from "@/domains/collection/queries";
import { disbursementQueryKeys } from "@/domains/disbursement/queries";
import { walletQueryKeys } from "@/domains/wallet/queries";
import { authQueryKeys } from "@/domains/auth/queries";
import { formatCurrency, formatTransactionTimestamp } from "@/lib/formatters";
import { Flow, useFlow } from "@/lib/flows";
import {
  BANK_PAYOUT_CHANNEL,
  COLLECTION_STATUS,
  COLLECTION_CHANNEL,
  MOBILE_PAYOUT_CHANNEL,
  PAYOUT_STATUS,
} from "@/lib/tembo-dashboard";
import type { Wallet } from "@/lib/tembo-dashboard";
import { cn } from "@/lib/utils";
import {
  getWalletKind,
  INITIAL_WALLET_VIEW_FILTERS,
} from "@/features/wallet-view/presenters";
import { useWalletView } from "@/features/wallet-view/use-wallet-view";
import type {
  WalletStatusCategory,
  WalletViewFilters,
  WalletViewStatus,
} from "@/features/wallet-view/types";

// ---------------------------------------------------------------------------
// Filters panel state — kept local because it's specific to wallet-view
// ---------------------------------------------------------------------------

type FiltersPanelState = { open: boolean };

// ---------------------------------------------------------------------------
// Shared presentational helpers
// ---------------------------------------------------------------------------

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
          {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
        </Button>
      ) : null}
    </div>
  );
}

function PanelSection({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      {children}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------

function getActiveFilterCount(filters: WalletViewFilters) {
  let count = 0;

  if (filters.channel.trim()) {
    count += 1;
  }

  if (filters.status !== "Any Status") {
    count += 1;
  }

  if (filters.id.trim()) {
    count += 1;
  }

  if (filters.msisdn.trim()) {
    count += 1;
  }

  if (filters.reference.trim()) {
    count += 1;
  }

  if (filters.startDate) {
    count += 1;
  }

  if (filters.endDate) {
    count += 1;
  }

  return count;
}

function getStatusOptions(wallet: Wallet | null) {
  const walletKind = wallet ? getWalletKind(wallet) : null;
  const statuses = walletKind === "collection"
    ? COLLECTION_STATUS
    : walletKind === "disbursement"
      ? PAYOUT_STATUS
      : { ...COLLECTION_STATUS, ...PAYOUT_STATUS };

  if (!statuses) {
    return [];
  }

  return Array.from(
    new Set(
      Object.values(statuses).filter(
        (value): value is string =>
          typeof value === "string" && value.trim().length > 0,
      ),
    ),
  );
}

function getChannelOptions(wallet: Wallet | null) {
  const walletKind = wallet ? getWalletKind(wallet) : null;

  if (walletKind === "collection") {
    return Object.values(COLLECTION_CHANNEL);
  }

  if (walletKind === "disbursement") {
    return [
      ...Object.values(MOBILE_PAYOUT_CHANNEL),
      BANK_PAYOUT_CHANNEL.BANK,
    ];
  }

  return [
    ...Object.values(COLLECTION_CHANNEL),
    ...Object.values(MOBILE_PAYOUT_CHANNEL),
    BANK_PAYOUT_CHANNEL.BANK,
  ];
}

function sanitizeWalletFilters(
  filters: WalletViewFilters,
  wallet: Wallet | null,
): WalletViewFilters {
  const allowedChannels = getChannelOptions(wallet).map((channel) => String(channel));
  const allowedStatuses = getStatusOptions(wallet).map((status) => String(status));
  const nextChannel =
    filters.channel.trim() && allowedChannels.includes(filters.channel)
      ? filters.channel
      : "";
  const nextStatus =
    filters.status === "Any Status" || allowedStatuses.includes(filters.status)
      ? filters.status
      : "Any Status";

  if (nextChannel === filters.channel && nextStatus === filters.status) {
    return filters;
  }

  return {
    ...filters,
    channel: nextChannel,
    page: 1,
    status: nextStatus,
  };
}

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

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function WalletView() {
  const queryClient = useQueryClient();
  const { startFlow } = useFlow();
  const {
    activity,
    activityError,
    defaultWalletId,
    filters,
    isLoadingActivity,
    selectWallet,
    selectedWallet,
    setDefaultWallet,
    setFilters,
    wallets,
    walletsQuery,
  } = useWalletView();

  const [filtersPanel, setFiltersPanel] = React.useState<FiltersPanelState>({
    open: false,
  });
  const [draftFilters, setDraftFilters] = React.useState<WalletViewFilters>(
    INITIAL_WALLET_VIEW_FILTERS,
  );

  const isRefreshing =
    useIsFetching({
      predicate: (query) =>
        query.queryKey[0] === authQueryKeys.all[0] ||
        query.queryKey[0] === walletQueryKeys.all[0] ||
        query.queryKey[0] === collectionQueryKeys.all[0] ||
        query.queryKey[0] === disbursementQueryKeys.all[0],
    }) > 0;

  const activeFilterCount = getActiveFilterCount(filters);
  const channelOptions = getChannelOptions(selectedWallet);
  const statusOptions = getStatusOptions(selectedWallet);
  const pageStart = activity.matchingCount
    ? (activity.page - 1) * activity.pageSize + 1
    : 0;
  const pageEnd = activity.matchingCount
    ? Math.min(activity.page * activity.pageSize, activity.matchingCount)
    : 0;
  const visiblePageNumbers = getVisiblePageNumbers(activity.page, activity.totalPages);

  async function refreshDashboard() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: authQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: walletQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: collectionQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: disbursementQueryKeys.all }),
    ]);
  }

  function openFiltersPanel() {
    setDraftFilters(sanitizeWalletFilters(filters, selectedWallet));
    setFiltersPanel({ open: true });
  }

  function closeFiltersPanel() {
    setFiltersPanel({ open: false });
  }

  React.useEffect(() => {
    setFilters((current) => sanitizeWalletFilters(current, selectedWallet));
    setDraftFilters((current) => sanitizeWalletFilters(current, selectedWallet));
  }, [selectedWallet, setFilters]);

  if (walletsQuery.isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (walletsQuery.isError) {
    return (
      <Card>
        <CardContent className="flex min-h-[12rem] flex-col items-center justify-center gap-4 text-center">
          <WalletCards className="size-10 text-muted-foreground" />
          <div className="space-y-1">
            <p className="font-medium">Wallets are unavailable.</p>
            <p className="text-sm text-muted-foreground">
              {walletsQuery.error.message}
            </p>
          </div>
          <Button
            onClick={() => {
              void refreshDashboard();
            }}
            variant="outline"
          >
            <RefreshCw className={isRefreshing ? "size-4 animate-spin" : "size-4"} />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">
                  {selectedWallet?.accountName ?? "Wallet"}
                </CardTitle>
                {selectedWallet?.accountNo === defaultWalletId ? (
                  <Bookmark className="size-4 fill-primary text-primary" />
                ) : null}
              </div>
              <p className="mt-1 text-sm font-medium text-foreground">
                {selectedWallet
                  ? formatCurrency(selectedWallet.balance.numericValue, selectedWallet.currency)
                  : "—"}
              </p>
            </div>

            <div className="flex items-center">
              {wallets.length > 1 ? (
                <Button
                  className="rounded-r-none border-r-0"
                  onClick={() => {
                    startFlow(Flow.ChangeWallet, {
                      defaultWalletId,
                      onSelectWallet: selectWallet,
                      selectedWalletId: selectedWallet?.accountNo ?? null,
                      wallets,
                    });
                  }}
                  size="sm"
                  variant="outline"
                >
                  <ArrowLeftRight className="size-4" />
                  Change Wallet
                </Button>
              ) : null}
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Wallet actions"
                  className={cn(
                    buttonVariants({ size: "sm", variant: "outline" }),
                    wallets.length > 1 ? "rounded-l-none px-2" : "px-2",
                  )}
                >
                  <EllipsisVertical className="size-4 text-muted-foreground" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    onClick={() => {
                      if (selectedWallet) {
                        startFlow(Flow.WalletInfo, {
                          wallet: selectedWallet,
                        });
                      }
                    }}
                  >
                    <Info className="size-4" />
                    View Info
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      if (selectedWallet) {
                        startFlow(Flow.DownloadStatement, {
                          wallet: selectedWallet,
                        });
                      }
                    }}
                  >
                    <Download className="size-4" />
                    Download Statement
                  </DropdownMenuItem>
                  {selectedWallet && selectedWallet.accountNo !== defaultWalletId ? (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => {
                          setDefaultWallet(selectedWallet.accountNo);
                          toast.success(`${selectedWallet.accountName} set as default wallet.`);
                        }}
                      >
                        <Bookmark className="size-4" />
                        Set as Default
                      </DropdownMenuItem>
                    </>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>

        <Separator />

        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-base">Transactions</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              {activity.matchingCount} matching records
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => {
                if (selectedWallet) {
                  startFlow(Flow.DownloadHistory, {
                    filters,
                    kind: getWalletKind(selectedWallet),
                    wallet: selectedWallet,
                  });
                }
              }}
              size="sm"
              variant="outline"
            >
              <Download className="size-4" />
              Download
            </Button>
            <Button onClick={openFiltersPanel} size="sm" variant="outline">
              <Filter className="size-4" />
              Filters
              {activeFilterCount ? (
                <Badge className="ml-1 border-primary/20 bg-primary/10 text-primary" variant="outline">
                  {activeFilterCount}
                </Badge>
              ) : null}
            </Button>
          </div>
        </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-hidden rounded-lg border">
              <div className="max-h-[38rem] overflow-y-auto">
                <Table className="min-w-[1080px] table-auto">
                  <TableHeader className="sticky top-0 z-10 bg-muted/50 shadow-[0_1px_0_rgba(15,23,42,0.06)]">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-14">#</TableHead>
                    <TableHead className="min-w-[11rem]">System Date</TableHead>
                    <TableHead className="w-[10rem]">ID</TableHead>
                    <TableHead className="min-w-[9rem]">MSISDN</TableHead>
                    <TableHead className="min-w-[10rem] max-w-[12rem]">Channel</TableHead>
                    <TableHead className="w-[10rem]">Reference</TableHead>
                    <TableHead className="min-w-[8rem] text-right">Amount</TableHead>
                    <TableHead className="min-w-[9rem]">Status</TableHead>
                    <TableHead className="min-w-[14rem] max-w-[18rem]">Narration</TableHead>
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
                            {activityError.message || "An unexpected error occurred while loading wallet activity."}
                          </p>
                          <Button
                            onClick={() => {
                              void refreshDashboard();
                            }}
                            size="sm"
                            variant="outline"
                          >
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
                          startFlow(Flow.TransactionDetails, { transaction });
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
                        <TableCell>
                          {resolveText(transaction.msisdn)}
                        </TableCell>
                        <TableCell>
                          <span className="block max-w-[12rem] truncate" title={resolveText(transaction.channel)}>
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
                            className="block max-w-[18rem] truncate"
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
                            <p className="text-sm font-medium text-foreground">No transactions found</p>
                            <p className="text-xs text-muted-foreground">
                              {activeFilterCount > 0
                                ? "Try adjusting your filters to see more results."
                                : "There are no transactions for this wallet yet."}
                            </p>
                          </div>
                          {activeFilterCount > 0 ? (
                            <Button
                              onClick={() => {
                                setFilters(INITIAL_WALLET_VIEW_FILTERS);
                              }}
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

            <div className="flex flex-col gap-3 border-t pt-4 lg:flex-row lg:items-center lg:justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {pageStart} to {pageEnd} of {activity.matchingCount} entries
              </p>

              {activity.totalPages > 1 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    disabled={activity.page <= 1}
                    onClick={() => {
                      setFilters((current) => ({
                        ...current,
                        page: Math.max(1, current.page - 1),
                      }));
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
                        setFilters((current) => ({
                          ...current,
                          page: pageNumber,
                        }));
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
                      setFilters((current) => ({
                        ...current,
                        page: Math.min(activity.totalPages, current.page + 1),
                      }));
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
      </Card>

      {/* Filters panel — stays local because it manages wallet-view-specific draft state */}
      <Sheet
        onOpenChange={(open) => {
          if (!open) {
            closeFiltersPanel();
          }
        }}
        open={filtersPanel.open}
      >
        <SheetContent side="right">
          <div className="flex h-full flex-col">
            <SheetHeader>
              <SheetTitle>Filter Transactions</SheetTitle>
              <SheetDescription>
                Adjust the history table filters for the selected wallet.
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="space-y-5">
              <PanelSection title="Filters">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Channel
                    </p>
                    <Select
                      onValueChange={(value) => {
                        const nextChannel =
                          value && value !== "Any Channel" ? value : "";

                        setDraftFilters((current) => ({
                          ...current,
                          channel: nextChannel,
                          page: 1,
                        }));
                      }}
                      value={draftFilters.channel || "Any Channel"}
                    >
                      <SelectTrigger className="h-10 w-full bg-background">
                        <SelectValue placeholder="Channel" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem label="Any Channel" value="Any Channel">Any Channel</SelectItem>
                        {channelOptions.map((channel) => (
                          <SelectItem key={channel} value={channel}>
                            {channel}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Status
                    </p>
                    <Select
                      onValueChange={(value) => {
                        setDraftFilters((current) => ({
                          ...current,
                          page: 1,
                          status: value as WalletViewStatus,
                        }));
                      }}
                      value={draftFilters.status}
                    >
                      <SelectTrigger className="h-10 w-full bg-background">
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem label="Any Status" value="Any Status">Any Status</SelectItem>
                        {statusOptions.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </PanelSection>

              <PanelSection title="Search">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Transaction ID
                    </p>
                    <Input
                      className="h-10 bg-background"
                      onChange={(event) => {
                        setDraftFilters((current) => ({
                          ...current,
                          id: event.target.value,
                          page: 1,
                        }));
                      }}
                      placeholder="Exact transaction ID"
                      value={draftFilters.id}
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Reference
                    </p>
                    <Input
                      className="h-10 bg-background"
                      onChange={(event) => {
                        setDraftFilters((current) => ({
                          ...current,
                          page: 1,
                          reference: event.target.value,
                        }));
                      }}
                      placeholder="Reference value"
                      value={draftFilters.reference}
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      MSISDN
                    </p>
                    <Input
                      className="h-10 bg-background"
                      onChange={(event) => {
                        setDraftFilters((current) => ({
                          ...current,
                          msisdn: event.target.value,
                          page: 1,
                        }));
                      }}
                      placeholder="Recipient or sender number"
                      value={draftFilters.msisdn}
                    />
                  </div>
                </div>
              </PanelSection>

              <PanelSection title="Date Range">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Start Date
                    </p>
                    <Input
                      className="h-10 bg-background"
                      onChange={(event) => {
                        setDraftFilters((current) => ({
                          ...current,
                          page: 1,
                          startDate: event.target.value || null,
                        }));
                      }}
                      type="date"
                      value={draftFilters.startDate ?? ""}
                    />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      End Date
                    </p>
                    <Input
                      className="h-10 bg-background"
                      onChange={(event) => {
                        setDraftFilters((current) => ({
                          ...current,
                          endDate: event.target.value || null,
                          page: 1,
                        }));
                      }}
                      type="date"
                      value={draftFilters.endDate ?? ""}
                    />
                  </div>
                </div>
              </PanelSection>
            </SheetBody>
            <SheetFooter className="justify-between">
              <Button
                onClick={() => {
                  setDraftFilters(INITIAL_WALLET_VIEW_FILTERS);
                  setFilters(INITIAL_WALLET_VIEW_FILTERS);
                  closeFiltersPanel();
                }}
                variant="outline"
              >
                Reset
              </Button>
              <div className="flex items-center gap-2">
                <Button onClick={closeFiltersPanel} variant="ghost">
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    setFilters({
                      ...draftFilters,
                      direction: "all",
                      page: 1,
                    });
                    closeFiltersPanel();
                  }}
                >
                  Apply Filters
                </Button>
              </div>
            </SheetFooter>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
