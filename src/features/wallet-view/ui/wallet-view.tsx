"use client";

import * as React from "react";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Filter,
  Info,
  Loader2,
  RefreshCw,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
  WALLET_TABLE_SIZE_OPTIONS,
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

  if (filters.status !== "all") {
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
      <span className="font-mono text-xs text-foreground" title={resolved}>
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

function WalletCard({
  active,
  onOpenInfo,
  onOpenStatement,
  onSelect,
  wallet,
}: {
  active: boolean;
  onOpenInfo: () => void;
  onOpenStatement: () => void;
  onSelect: () => void;
  wallet: Wallet;
}) {
  const viewModel = toWalletViewModel(wallet);

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    onSelect();
  }

  return (
    <Card
      className={cn(
        "cursor-pointer border border-border/70 bg-card transition-all",
        active
          ? "ring-2 ring-primary/25 shadow-[0_16px_38px_-30px_rgba(22,32,44,0.4)]"
          : "hover:ring-2 hover:ring-primary/12 hover:shadow-[0_14px_34px_-30px_rgba(22,32,44,0.28)]",
      )}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <CardHeader className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl leading-none">{viewModel.flag}</span>
              <CardTitle className="text-base">{wallet.accountName}</CardTitle>
            </div>
            <Badge
              className="border-border/80 bg-muted/60 text-muted-foreground"
              variant="outline"
            >
              {viewModel.typeLabel}
            </Badge>
          </div>
          <span
            aria-hidden="true"
            className={cn(
              "mt-1 size-3.5 rounded-full border-2",
              active
                ? "border-primary bg-primary shadow-[0_0_0_4px_rgba(40,171,227,0.14)]"
                : "border-muted-foreground/20 bg-transparent",
            )}
          />
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm font-medium text-muted-foreground">
          Available Balance
        </p>
        <p className="mt-2 text-[1.75rem] font-semibold text-foreground">
          {formatCurrency(wallet.balance.numericValue, wallet.currency)}
        </p>
      </CardContent>
      {active ? (
        <CardFooter className="grid grid-cols-[1fr_auto_1fr] gap-0 border-t bg-transparent p-0">
          <Button
            className="h-14 w-full rounded-none border-0 bg-transparent px-4 text-foreground hover:bg-muted/30"
            onClick={(event) => {
              event.stopPropagation();
              onOpenInfo();
            }}
            size="sm"
            variant="ghost"
          >
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Info className="size-4" />
            </span>
            <span>View Info</span>
          </Button>
          <div className="h-full w-px bg-border" />
          <Button
            className="h-14 w-full rounded-none border-0 bg-transparent px-4 text-foreground hover:bg-muted/30"
            onClick={(event) => {
              event.stopPropagation();
              onOpenStatement();
            }}
            size="sm"
            variant="ghost"
          >
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Download className="size-4" />
            </span>
            <span>Download Statement</span>
          </Button>
        </CardFooter>
      ) : null}
    </Card>
  );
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
    filters,
    isLoadingActivity,
    selectWallet,
    selectedWallet,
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
      <div className="space-y-6">
        <section className="grid gap-4 xl:grid-cols-3">
          {wallets.map((wallet) => (
            <WalletCard
              active={wallet.accountNo === selectedWallet?.accountNo}
              key={wallet.accountNo}
              onOpenInfo={() => {
                openWalletInfoPanel(wallet.accountNo);
              }}
              onOpenStatement={() => {
                openStatementPanel(wallet.accountNo);
              }}
              onSelect={() => {
                selectWallet(wallet.accountNo);
              }}
              wallet={wallet}
            />
          ))}
        </section>

        <Card>
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="text-lg">
                {selectedWallet
                  ? `${selectedWallet.accountName} Transactions History`
                  : "Transactions History"}
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Select a wallet card to review transaction history and open detail flows.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={openHistoryDownloadPanel} size="sm" variant="outline">
                <Download className="size-4" />
                Download Results
              </Button>
              <Button onClick={openFiltersPanel} size="sm" variant="outline">
                <Filter className="size-4" />
                Filters
                {activeFilterCount ? (
                  <Badge className="ml-1 bg-primary/10 text-primary" variant="outline">
                    {activeFilterCount}
                  </Badge>
                ) : null}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2 text-sm text-muted-foreground lg:flex-row lg:items-center lg:justify-between">
              <p>{activity.matchingCount} matching records</p>
            </div>

            <div className="overflow-hidden rounded-xl border">
              <div className="max-h-[38rem] overflow-y-auto">
                <Table className="min-w-[1080px] table-auto">
                  <TableHeader className="sticky top-0 z-10 bg-card shadow-[0_1px_0_rgba(15,23,42,0.08)]">
                  <TableRow>
                    <TableHead className="w-14">#</TableHead>
                    <TableHead className="min-w-[11rem] bg-card">System Date</TableHead>
                    <TableHead className="w-[10rem] bg-card">ID</TableHead>
                    <TableHead className="min-w-[9rem] bg-card">MSISDN</TableHead>
                    <TableHead className="min-w-[10rem] max-w-[12rem] bg-card">Channel</TableHead>
                    <TableHead className="w-[10rem] bg-card">Reference</TableHead>
                    <TableHead className="min-w-[8rem] bg-card text-right">Amount</TableHead>
                    <TableHead className="min-w-[9rem] bg-card">Status</TableHead>
                    <TableHead className="min-w-[14rem] max-w-[18rem] bg-card">Narration</TableHead>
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
                        className="cursor-pointer"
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
                        <TableCell className="font-medium">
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
                        <TableCell className="text-right font-medium">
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
                    <TableRow>
                      <TableCell className="py-10 text-center text-muted-foreground" colSpan={9}>
                        No transactions matched the current filters.
                      </TableCell>
                    </TableRow>
                  )}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t pt-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <span>Show</span>
                  <Select
                    onValueChange={(value) => {
                      setFilters((current) => ({
                        ...current,
                        page: 1,
                        pageSize: Number(value),
                      }));
                    }}
                    value={String(filters.pageSize)}
                  >
                    <SelectTrigger className="h-9 w-[92px] shrink-0 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {WALLET_TABLE_SIZE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={String(option)}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <span>entries</span>
                </div>
                <p>
                  Showing {pageStart} to {pageEnd} of {activity.matchingCount} entries
                </p>
              </div>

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
      </div>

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
                <PanelSection title="Transaction Filters">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        Channel
                      </p>
                      <Select
                        onValueChange={(value) => {
                          const nextChannel =
                            value && value !== "__all__" ? value : "";

                          setDraftFilters((current) => ({
                            ...current,
                            channel: nextChannel,
                            page: 1,
                          }));
                        }}
                        value={draftFilters.channel || "__all__"}
                      >
                        <SelectTrigger className="h-10 w-full bg-background">
                          <SelectValue placeholder="Channel" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__all__">All channels</SelectItem>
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

                <PanelSection title="Status">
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
                        <SelectItem value="all">All statuses</SelectItem>
                        {statusOptions.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                          value: filters.channel.trim() || "All channels",
                        },
                        {
                          label: "Status",
                          value: filters.status === "all" ? "All statuses" : filters.status,
                        },
                        {
                          label: "Transaction ID",
                          value: filters.id.trim() || "Any",
                        },
                        {
                          label: "Reference",
                          value: filters.reference.trim() || "Any",
                        },
                        {
                          label: "MSISDN",
                          value: filters.msisdn.trim() || "Any",
                        },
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
        </SheetContent>
      </Sheet>
    </>
  );
}
