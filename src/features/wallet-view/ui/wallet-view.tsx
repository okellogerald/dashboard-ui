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
import { downloadCollectionHistory } from "@/domains/collection/client";
import { CollectionQueries, collectionQueryKeys } from "@/domains/collection/queries";
import { downloadDisbursementHistory } from "@/domains/disbursement/client";
import { DisbursementQueries, disbursementQueryKeys } from "@/domains/disbursement/queries";
import { downloadWalletStatement } from "@/domains/wallet/client";
import { WalletQueries, walletQueryKeys } from "@/domains/wallet/queries";
import type { WalletStatementRange } from "@/domains/wallet/types";
import { authQueryKeys } from "@/domains/auth/queries";
import { UnauthorizedError } from "@/lib/api";
import {
  inclusiveDayCount,
  parseDateInput,
  resolveHistoryDateRange,
  statementDefaultRange,
  toDateInputValue,
} from "@/lib/date";
import { formatCurrency, formatTransactionTimestamp } from "@/lib/formatters";
import {
  BANK_PAYOUT_CHANNEL,
  COLLECTION_STATUS,
  COLLECTION_CHANNEL,
  MOBILE_PAYOUT_CHANNEL,
  PAYOUT_STATUS,
} from "@/lib/tembo-dashboard";
import type { Collection, Payout, Wallet, WalletInfo } from "@/lib/tembo-dashboard";
import { cn } from "@/lib/utils";
import {
  buildCollectionHistoryDownloadQuery,
  buildDisbursementHistoryDownloadQuery,
  INITIAL_WALLET_VIEW_FILTERS,
  toWalletViewModel,
} from "@/features/wallet-view/presenters";
import { useWalletView } from "@/features/wallet-view/use-wallet-view";
import type {
  WalletActivityRow,
  WalletStatusCategory,
  WalletViewFilters,
  WalletViewStatus,
} from "@/features/wallet-view/types";

type PanelState =
  | { kind: "change-wallet" }
  | { kind: "filters" }
  | { kind: "results-download" }
  | { kind: "statement"; walletId: string }
  | { kind: "transaction"; transaction: WalletActivityRow }
  | { kind: "wallet-info"; walletId: string };

type DetailItem = {
  label: string;
  value: React.ReactNode;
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

function DetailGrid({ items }: { items: DetailItem[] }) {
  return (
    <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map((item) => (
        <div className="space-y-1" key={item.label}>
          <p className="text-xs font-medium text-muted-foreground">
            {item.label}
          </p>
          <div className="text-sm text-foreground">{item.value}</div>
        </div>
      ))}
    </div>
  );
}

function resolveText(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : "—";
}

function getStatementRangeFromFilters(
  filters: WalletViewFilters,
): WalletStatementRange {
  const fallbackRange = statementDefaultRange();

  return {
    endDate: filters.endDate ?? toDateInputValue(fallbackRange.end),
    startDate: filters.startDate ?? toDateInputValue(fallbackRange.start),
  };
}

function getHistoryDownloadRangeFromFilters(
  filters: WalletViewFilters,
): WalletStatementRange {
  const resolved = resolveHistoryDateRange(filters.startDate, filters.endDate);

  return {
    endDate: toDateInputValue(resolved.end),
    startDate: toDateInputValue(resolved.start),
  };
}

function getHistoryDownloadValidationMessage(range: WalletStatementRange) {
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

function getStatusOptions(wallet: Wallet | null) {
  const statuses = wallet?.isCollectionWallet()
    ? COLLECTION_STATUS
    : wallet?.isDisbursementWallet()
      ? PAYOUT_STATUS
      : null;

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
  if (wallet?.isCollectionWallet()) {
    return Object.values(COLLECTION_CHANNEL);
  }

  if (wallet?.isDisbursementWallet()) {
    return [
      ...Object.values(MOBILE_PAYOUT_CHANNEL),
      BANK_PAYOUT_CHANNEL.BANK,
    ];
  }

  return [];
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

function renderWalletInfoItems(wallet: Wallet, balance: WalletInfo | null): DetailItem[] {
  const viewModel = toWalletViewModel(wallet);

  return [
    { label: "Account Name", value: wallet.accountName },
    { label: "Type", value: viewModel.typeLabel },
    { label: "Country", value: `${viewModel.flag} ${viewModel.country}` },
    { label: "Account Number", value: <span className="font-mono text-xs">{wallet.accountNo}</span> },
    { label: "Currency", value: wallet.currency },
    {
      label: "Available Balance",
      value: formatCurrency(
        balance?.availableBalance.numericValue ?? wallet.balance.numericValue,
        balance?.currencyCode ?? wallet.currency,
      ),
    },
    {
      label: "Current Balance",
      value: balance
        ? formatCurrency(balance.currentBalance.numericValue, balance.currencyCode)
        : "—",
    },
    {
      label: "Actual Balance",
      value: balance
        ? formatCurrency(balance.actualBalance.numericValue, balance.currencyCode)
        : "—",
    },
    { label: "Account Status", value: resolveText(balance?.accountStatus) },
  ];
}

function renderCollectionDetailItems(collection: Collection): DetailItem[] {
  return [
    { label: "ID", value: <span className="font-mono text-xs">{collection.id}</span> },
    {
      label: "System Date",
      value: formatTransactionTimestamp(collection.createdAt.toISOString()),
    },
    {
      label: "Transaction Date",
      value: formatTransactionTimestamp(collection.transactionDate.toISOString()),
    },
    { label: "Status", value: resolveText(collection.status) },
    { label: "Status Message", value: resolveText(collection.statusMessage) },
    { label: "MSISDN", value: resolveText(collection.msisdn) },
    { label: "Channel", value: resolveText(collection.channel) },
    { label: "Reference", value: resolveText(collection.reference) },
    { label: "Partner Reference", value: resolveText(collection.partnerReference) },
    {
      label: "Amount",
      value: formatCurrency(collection.amount.numericValue, collection.currencyCode),
    },
    {
      label: "Posted Amount",
      value: collection.postedAmount
        ? formatCurrency(collection.postedAmount.numericValue, collection.currencyCode)
        : "—",
    },
    {
      label: "Service Fee",
      value: collection.serviceFee
        ? formatCurrency(collection.serviceFee.numericValue, collection.currencyCode)
        : "—",
    },
    { label: "Wallet ID", value: resolveText(collection.walletId) },
    { label: "Account Number", value: <span className="font-mono text-xs">{collection.accountNo}</span> },
    { label: "Transaction ID", value: resolveText(collection.transactionId) },
    { label: "Request ID", value: resolveText(collection.requestId) },
    {
      label: "Completed At",
      value: collection.completedAt
        ? formatTransactionTimestamp(collection.completedAt.toISOString())
        : "—",
    },
    { label: "Narration", value: resolveText(collection.narration) },
    { label: "Notes", value: resolveText(collection.notes) },
  ];
}

function renderDisbursementDetailItems(payout: Payout): DetailItem[] {
  return [
    { label: "ID", value: <span className="font-mono text-xs">{payout.id}</span> },
    {
      label: "System Date",
      value: formatTransactionTimestamp(payout.createdAt.toISOString()),
    },
    {
      label: "Transaction Date",
      value: formatTransactionTimestamp(payout.transactionDate.toISOString()),
    },
    { label: "Status", value: resolveText(payout.statusCodeText) },
    { label: "Status Description", value: resolveText(payout.statusDescription) },
    { label: "MSISDN", value: resolveText(payout.msisdn) },
    { label: "Channel", value: resolveText(payout.serviceCode) },
    { label: "Reference", value: resolveText(payout.transactionRef) },
    { label: "Transaction ID", value: resolveText(payout.transactionId) },
    { label: "Request ID", value: resolveText(payout.requestId) },
    { label: "Recipient", value: resolveText(payout.recipientNames) },
    {
      label: "Amount",
      value: formatCurrency(payout.amount.numericValue, payout.currencyCode),
    },
    {
      label: "Posted Amount",
      value: payout.postedAmount
        ? formatCurrency(payout.postedAmount.numericValue, payout.currencyCode)
        : "—",
    },
    {
      label: "Service Fee",
      value: payout.serviceFee
        ? formatCurrency(payout.serviceFee.numericValue, payout.currencyCode)
        : "—",
    },
    { label: "Wallet ID", value: resolveText(payout.walletId) },
    { label: "External ID", value: resolveText(payout.externalId) },
    { label: "Receipt Number", value: resolveText(payout.receiptNumber) },
    { label: "Narration", value: resolveText(payout.narration) },
    { label: "Notes", value: resolveText(payout.notes) },
  ];
}

export function WalletView() {
  const queryClient = useQueryClient();
  const {
    activity,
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

  const [panelState, setPanelState] = React.useState<PanelState | null>(null);
  const [draftFilters, setDraftFilters] = React.useState<WalletViewFilters>(
    INITIAL_WALLET_VIEW_FILTERS,
  );
  const [statementRange, setStatementRange] = React.useState<WalletStatementRange>(
    () => getStatementRangeFromFilters(INITIAL_WALLET_VIEW_FILTERS),
  );
  const [historyDownloadRange, setHistoryDownloadRange] =
    React.useState<WalletStatementRange>(() =>
      getHistoryDownloadRangeFromFilters(INITIAL_WALLET_VIEW_FILTERS),
    );
  const [isStatementDownloadPending, setIsStatementDownloadPending] =
    React.useState(false);
  const [isHistoryDownloadPending, setIsHistoryDownloadPending] =
    React.useState(false);

  const panelWalletId =
    panelState?.kind === "wallet-info" || panelState?.kind === "statement"
      ? panelState.walletId
      : null;
  const panelWallet =
    wallets.find((wallet) => wallet.accountNo === panelWalletId) ?? null;
  const panelTransaction =
    panelState?.kind === "transaction" ? panelState.transaction : null;

  const walletInfoQuery = WalletQueries.useFetchWalletInfo(panelWalletId, {
    enabled: panelState?.kind === "wallet-info" && Boolean(panelWalletId),
  });
  const walletBalanceQuery = WalletQueries.useFetchWalletBalance(panelWalletId, {
    enabled: panelState?.kind === "wallet-info" && Boolean(panelWalletId),
  });
  const collectionDetailQuery = CollectionQueries.useFetchCollection(
    panelTransaction?.kind === "collection" ? panelTransaction.id : null,
    {
      enabled:
        panelState?.kind === "transaction" &&
        panelTransaction?.kind === "collection",
    },
  );
  const disbursementDetailQuery = DisbursementQueries.useFetchDisbursement(
    panelTransaction?.kind === "disbursement" ? panelTransaction.id : null,
    {
      enabled:
        panelState?.kind === "transaction" &&
        panelTransaction?.kind === "disbursement",
    },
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
  const historyDownloadValidationMessage =
    getHistoryDownloadValidationMessage(historyDownloadRange);

  async function refreshDashboard() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: authQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: walletQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: collectionQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: disbursementQueryKeys.all }),
    ]);
  }

  function openFiltersPanel() {
    setDraftFilters(filters);
    setPanelState({ kind: "filters" });
  }

  function openHistoryDownloadPanel() {
    setHistoryDownloadRange(getHistoryDownloadRangeFromFilters(filters));
    setPanelState({ kind: "results-download" });
  }

  function openWalletInfoPanel(walletId: string) {
    setPanelState({ kind: "wallet-info", walletId });
  }

  function openStatementPanel(walletId: string) {
    setStatementRange(getStatementRangeFromFilters(filters));
    setPanelState({ kind: "statement", walletId });
  }

  function closePanel() {
    setPanelState(null);
  }

  async function handleStatementDownload() {
    if (panelState?.kind !== "statement") {
      return;
    }

    const startDate = parseDateInput(statementRange.startDate);
    const endDate = parseDateInput(statementRange.endDate);

    if (!startDate || !endDate || startDate.getTime() > endDate.getTime()) {
      toast.error("Choose a valid statement date range.");
      return;
    }

    try {
      setIsStatementDownloadPending(true);
      await downloadWalletStatement(panelState.walletId, statementRange);
      toast.success("Wallet statement downloaded.");
      closePanel();
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Wallet statement download failed.",
      );
    } finally {
      setIsStatementDownloadPending(false);
    }
  }

  async function handleHistoryDownload() {
    if (!selectedWallet) {
      return;
    }

    const validationMessage =
      getHistoryDownloadValidationMessage(historyDownloadRange);

    if (validationMessage) {
      toast.error(validationMessage);
      return;
    }

    try {
      setIsHistoryDownloadPending(true);

      if (selectedWallet.isCollectionWallet()) {
        await downloadCollectionHistory(
          buildCollectionHistoryDownloadQuery(filters, historyDownloadRange),
        );
      } else {
        await downloadDisbursementHistory(
          buildDisbursementHistoryDownloadQuery(filters, historyDownloadRange),
        );
      }

      toast.success("Transactions history downloaded.");
      closePanel();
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
      setIsHistoryDownloadPending(false);
    }
  }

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
                    setPanelState({ kind: "change-wallet" });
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
                        openWalletInfoPanel(selectedWallet.accountNo);
                      }
                    }}
                  >
                    <Info className="size-4" />
                    View Info
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      if (selectedWallet) {
                        openStatementPanel(selectedWallet.accountNo);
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
            <Button onClick={openHistoryDownloadPanel} size="sm" variant="outline">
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
                  ) : activity.rows.length ? (
                    activity.rows.map((transaction, index) => (
                      <TableRow
                        className="cursor-pointer even:bg-muted/30"
                        key={transaction.id}
                        onClick={() => {
                          setPanelState({
                            kind: "transaction",
                            transaction,
                          });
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

      <Sheet
        onOpenChange={(open) => {
          if (!open) {
            closePanel();
          }
        }}
        open={Boolean(panelState)}
      >
        <SheetContent side="right">
          {panelState?.kind === "filters" ? (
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
                    closePanel();
                  }}
                  variant="outline"
                >
                  Reset
                </Button>
                <div className="flex items-center gap-2">
                  <Button onClick={closePanel} variant="ghost">
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      setFilters({
                        ...draftFilters,
                        direction: "all",
                        page: 1,
                      });
                      closePanel();
                    }}
                  >
                    Apply Filters
                  </Button>
                </div>
              </SheetFooter>
            </div>
          ) : null}

          {panelState?.kind === "wallet-info" ? (
            <div className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>Wallet Information</SheetTitle>
                <SheetDescription>
                  {panelWallet ? panelWallet.accountName : "Selected wallet"}
                </SheetDescription>
              </SheetHeader>
              <SheetBody className="space-y-5">
                {walletInfoQuery.isLoading || walletBalanceQuery.isLoading ? (
                  <div className="flex min-h-[12rem] items-center justify-center">
                    <Loader2 className="size-5 animate-spin text-muted-foreground" />
                  </div>
                ) : panelWallet ? (
                  <PanelSection title="Overview">
                    <DetailGrid
                      items={renderWalletInfoItems(
                        walletInfoQuery.data ?? panelWallet,
                        walletBalanceQuery.data ?? null,
                      )}
                    />
                  </PanelSection>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Wallet information is unavailable.
                  </p>
                )}
              </SheetBody>
              <SheetFooter>
                <Button onClick={closePanel} variant="outline">
                  Close
                </Button>
              </SheetFooter>
            </div>
          ) : null}

          {panelState?.kind === "results-download" ? (
            <div className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>Download Results</SheetTitle>
                <SheetDescription>
                  Export the current transaction history filters for the selected wallet
                  type.
                </SheetDescription>
              </SheetHeader>
              <SheetBody className="space-y-5">
                {selectedWallet ? (
                  <PanelSection title="Scope">
                    <DetailGrid
                      items={[
                        {
                          label: "Wallet",
                          value: selectedWallet.accountName,
                        },
                        {
                          label: "Type",
                          value: toWalletViewModel(selectedWallet).typeLabel,
                        },
                        {
                          label: "Channel",
                          value: filters.channel.trim() || "Any Channel",
                        },
                        {
                          label: "Status",
                          value: filters.status,
                        },
                        ...(filters.id.trim()
                          ? [{ label: "Transaction ID", value: filters.id.trim() }]
                          : []),
                        ...(filters.reference.trim()
                          ? [{ label: "Reference", value: filters.reference.trim() }]
                          : []),
                        ...(filters.msisdn.trim()
                          ? [{ label: "MSISDN", value: filters.msisdn.trim() }]
                          : []),
                      ]}
                    />
                  </PanelSection>
                ) : null}

                <PanelSection title="Export Range">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        Start Date
                      </p>
                      <Input
                        className="h-10 bg-background"
                        onChange={(event) => {
                          setHistoryDownloadRange((current) => ({
                            ...current,
                            startDate: event.target.value,
                          }));
                        }}
                        type="date"
                        value={historyDownloadRange.startDate}
                      />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        End Date
                      </p>
                      <Input
                        className="h-10 bg-background"
                        onChange={(event) => {
                          setHistoryDownloadRange((current) => ({
                            ...current,
                            endDate: event.target.value,
                          }));
                        }}
                        type="date"
                        value={historyDownloadRange.endDate}
                      />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    A maximum of 7 days can be exported. If the table had no date
                    range, the last 7 days are preselected automatically.
                  </p>
                  {historyDownloadValidationMessage ? (
                    <p className="text-sm font-medium text-rose-600">
                      {historyDownloadValidationMessage}
                    </p>
                  ) : null}
                </PanelSection>
              </SheetBody>
              <SheetFooter>
                <Button onClick={closePanel} variant="ghost">
                  Cancel
                </Button>
                <Button
                  disabled={Boolean(historyDownloadValidationMessage) || isHistoryDownloadPending}
                  onClick={() => {
                    void handleHistoryDownload();
                  }}
                >
                  {isHistoryDownloadPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Download className="size-4" />
                  )}
                  Download Results
                </Button>
              </SheetFooter>
            </div>
          ) : null}

          {panelState?.kind === "statement" ? (
            <div className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>Download Statement</SheetTitle>
                <SheetDescription>
                  {panelWallet
                    ? `Export a statement for ${panelWallet.accountName}.`
                    : "Export a wallet statement."}
                </SheetDescription>
              </SheetHeader>
              <SheetBody className="space-y-5">
                {panelWallet ? (
                  <PanelSection title="Wallet">
                    <DetailGrid
                      items={[
                        { label: "Account Name", value: panelWallet.accountName },
                        {
                          label: "Type",
                          value: toWalletViewModel(panelWallet).typeLabel,
                        },
                        {
                          label: "Available Balance",
                          value: formatCurrency(
                            panelWallet.balance.numericValue,
                            panelWallet.currency,
                          ),
                        },
                        {
                          label: "Account Number",
                          value: (
                            <span className="font-mono text-xs">
                              {panelWallet.accountNo}
                            </span>
                          ),
                        },
                      ]}
                    />
                  </PanelSection>
                ) : null}

                <PanelSection title="Statement Range">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        Start Date
                      </p>
                      <Input
                        onChange={(event) => {
                          setStatementRange((current) => ({
                            ...current,
                            startDate: event.target.value,
                          }));
                        }}
                        type="date"
                        value={statementRange.startDate}
                      />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        End Date
                      </p>
                      <Input
                        onChange={(event) => {
                          setStatementRange((current) => ({
                            ...current,
                            endDate: event.target.value,
                          }));
                        }}
                        type="date"
                        value={statementRange.endDate}
                      />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    A CSV file will be generated from the wallet statement endpoint for the selected date range.
                  </p>
                </PanelSection>
              </SheetBody>
              <SheetFooter>
                <Button onClick={closePanel} variant="ghost">
                  Cancel
                </Button>
                <Button
                  disabled={isStatementDownloadPending}
                  onClick={() => {
                    void handleStatementDownload();
                  }}
                >
                  {isStatementDownloadPending ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Download className="size-4" />
                  )}
                  Download CSV
                </Button>
              </SheetFooter>
            </div>
          ) : null}

          {panelState?.kind === "transaction" ? (
            <div className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>Transaction Details</SheetTitle>
                <SheetDescription>
                  Reference {resolveText(panelTransaction?.reference)}
                </SheetDescription>
              </SheetHeader>
              <SheetBody className="space-y-5">
                {panelTransaction ? (
                  <PanelSection title="Selected Transaction">
                    <DetailGrid
                      items={[
                        { label: "ID", value: <span className="font-mono text-xs">{panelTransaction.id}</span> },
                        {
                          label: "System Date",
                          value: formatTransactionTimestamp(panelTransaction.systemDate),
                        },
                        {
                          label: "Transaction Date",
                          value: formatTransactionTimestamp(panelTransaction.transactionDate),
                        },
                        { label: "MSISDN", value: resolveText(panelTransaction.msisdn) },
                        { label: "Channel", value: panelTransaction.channel },
                        { label: "Reference", value: resolveText(panelTransaction.reference) },
                        {
                          label: "Amount",
                          value: formatCurrency(
                            panelTransaction.amount,
                            panelTransaction.currency,
                          ),
                        },
                        {
                          label: "Status",
                          value: (
                            <StatusBadge
                              category={panelTransaction.statusCategory}
                              value={panelTransaction.status}
                            />
                          ),
                        },
                        {
                          label: "Narration",
                          value: resolveText(panelTransaction.narration),
                        },
                      ]}
                    />
                  </PanelSection>
                ) : null}

                {panelTransaction?.kind === "collection" ? (
                  collectionDetailQuery.isLoading ? (
                    <div className="flex min-h-[12rem] items-center justify-center">
                      <Loader2 className="size-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : collectionDetailQuery.isError ? (
                    <p className="text-sm text-muted-foreground">
                      {collectionDetailQuery.error.message}
                    </p>
                  ) : collectionDetailQuery.data ? (
                    <PanelSection title="Full Collection Details">
                      <DetailGrid items={renderCollectionDetailItems(collectionDetailQuery.data)} />
                    </PanelSection>
                  ) : null
                ) : null}

                {panelTransaction?.kind === "disbursement" ? (
                  disbursementDetailQuery.isLoading ? (
                    <div className="flex min-h-[12rem] items-center justify-center">
                      <Loader2 className="size-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : disbursementDetailQuery.isError ? (
                    <p className="text-sm text-muted-foreground">
                      {disbursementDetailQuery.error.message}
                    </p>
                  ) : disbursementDetailQuery.data ? (
                    <PanelSection title="Full Disbursement Details">
                      <DetailGrid
                        items={renderDisbursementDetailItems(disbursementDetailQuery.data)}
                      />
                    </PanelSection>
                  ) : null
                ) : null}
              </SheetBody>
              <SheetFooter>
                <Button onClick={closePanel} variant="outline">
                  Close
                </Button>
              </SheetFooter>
            </div>
          ) : null}

          {panelState?.kind === "change-wallet" ? (
            <div className="flex h-full flex-col">
              <SheetHeader>
                <SheetTitle>Change Wallet</SheetTitle>
                <SheetDescription>
                  Select a wallet to view its transactions.
                </SheetDescription>
              </SheetHeader>
              <SheetBody>
                <div className="divide-y divide-border">
                  {wallets.map((wallet) => {
                    const isActive = wallet.accountNo === selectedWallet?.accountNo;

                    return (
                      <button
                        className="flex w-full items-center gap-3 px-1 py-3.5 text-left transition-colors hover:bg-muted/50"
                        key={wallet.accountNo}
                        onClick={() => {
                          selectWallet(wallet.accountNo);
                          window.setTimeout(() => {
                            closePanel();
                          }, 400);
                        }}
                        type="button"
                      >
                        <span className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded-full",
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "border border-border",
                        )}>
                          {isActive ? <Check className="size-3" /> : null}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-foreground">
                              {wallet.accountName}
                            </p>
                            {wallet.accountNo === defaultWalletId ? (
                              <Bookmark className="size-3 fill-muted-foreground text-muted-foreground" />
                            ) : null}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {formatCurrency(wallet.balance.numericValue, wallet.currency)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </SheetBody>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
