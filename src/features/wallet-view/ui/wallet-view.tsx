"use client";

import { Download, Loader2, RefreshCw, WalletCards } from "lucide-react";
import {
  useIsFetching,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authQueryKeys } from "@/domains/auth/queries";
import { collectionQueryKeys } from "@/domains/collection/queries";
import { disbursementQueryKeys } from "@/domains/disbursement/queries";
import { walletQueryKeys } from "@/domains/wallet/queries";
import { UnauthorizedError } from "@/lib/api";
import type { Wallet } from "@/lib/tembo-dashboard";
import {
  formatCurrency,
  formatSignedAmount,
  formatTransactionTimestamp,
} from "@/lib/formatters";
import { toWalletViewModel } from "@/features/wallet-view/presenters";
import { useWalletView } from "@/features/wallet-view/use-wallet-view";
import type {
  WalletViewDirection,
  WalletViewStatus,
} from "@/features/wallet-view/types";

function StatusBadge({ value }: { value: WalletViewStatus | string }) {
  if (value === "completed") {
    return <Badge className="bg-emerald-500/15 text-emerald-700">Completed</Badge>;
  }

  if (value === "pending") {
    return <Badge className="bg-amber-500/15 text-amber-700">Pending</Badge>;
  }

  if (value === "failed") {
    return <Badge className="bg-rose-500/15 text-rose-700">Failed</Badge>;
  }

  return <Badge variant="outline">{value}</Badge>;
}

function WalletCard({
  active,
  onDownload,
  onSelect,
  wallet,
}: {
  active: boolean;
  onDownload: () => void;
  onSelect: () => void;
  wallet: Wallet;
}) {
  const viewModel = toWalletViewModel(wallet);

  return (
    <Card className={active ? "border-primary shadow-sm" : ""}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">{viewModel.flag}</span>
            <CardTitle className="text-base">{wallet.accountName}</CardTitle>
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>{viewModel.accountMask}</span>
            <Badge variant="outline">{viewModel.kind}</Badge>
          </div>
        </div>
        <Button className="shrink-0" onClick={onDownload} size="sm" variant="outline">
          <Download className="size-4" />
          History
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            Available Balance
          </p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {formatCurrency(wallet.balance.numericValue, wallet.currency)}
          </p>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div>
            <p className="text-muted-foreground">Country</p>
            <p className="font-medium">{viewModel.country}</p>
          </div>
          <Button onClick={onSelect} variant={active ? "default" : "secondary"}>
            {active ? "Selected" : "View Activity"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function WalletView() {
  const queryClient = useQueryClient();
  const {
    activity,
    downloadWalletHistory,
    filters,
    isLoadingActivity,
    selectWallet,
    selectedWallet,
    setFilters,
    wallets,
    walletsQuery,
  } = useWalletView();

  const isRefreshing =
    useIsFetching({
      predicate: (query) =>
        query.queryKey[0] === authQueryKeys.all[0] ||
        query.queryKey[0] === walletQueryKeys.all[0] ||
        query.queryKey[0] === collectionQueryKeys.all[0] ||
        query.queryKey[0] === disbursementQueryKeys.all[0],
    }) > 0;

  async function refreshDashboard() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: authQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: walletQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: collectionQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: disbursementQueryKeys.all }),
    ]);
  }

  async function handleDownload(wallet: Wallet) {
    try {
      await downloadWalletHistory(wallet);
      toast.success("History download started.");
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return;
      }

      toast.error(
        error instanceof Error ? error.message : "History download failed.",
      );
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
    <div className="space-y-6">
      <section className="grid gap-4 xl:grid-cols-3">
        {wallets.map((wallet) => (
          <WalletCard
            active={wallet.accountNo === selectedWallet?.accountNo}
            key={wallet.accountNo}
            onDownload={() => {
              void handleDownload(wallet);
            }}
            onSelect={() => {
              selectWallet(wallet.accountNo);
            }}
            wallet={wallet}
          />
        ))}
      </section>

      <Card>
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <CardTitle className="text-lg">
              {selectedWallet
                ? `${selectedWallet.accountName} Activity`
                : "Wallet Activity"}
            </CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Review balances, filters, and recent transaction activity.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Input
              onChange={(event) => {
                setFilters((current) => ({
                  ...current,
                  page: 1,
                  search: event.target.value,
                }));
              }}
              placeholder="Search reference or counterparty"
              value={filters.search}
            />
            <Select
              onValueChange={(value) => {
                setFilters((current) => ({
                  ...current,
                  page: 1,
                  status: value as WalletViewStatus,
                }));
              }}
              value={filters.status}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
              </SelectContent>
            </Select>
            <Select
              onValueChange={(value) => {
                setFilters((current) => ({
                  ...current,
                  direction: value as WalletViewDirection,
                  page: 1,
                }));
              }}
              value={filters.direction}
            >
              <SelectTrigger>
                <SelectValue placeholder="Direction" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All directions</SelectItem>
                <SelectItem value="credit">Credit</SelectItem>
                <SelectItem value="debit">Debit</SelectItem>
              </SelectContent>
            </Select>
            <Input
              onChange={(event) => {
                setFilters((current) => ({
                  ...current,
                  endDate: event.target.value || null,
                  page: 1,
                }));
              }}
              type="date"
              value={filters.endDate ?? ""}
            />
            <Input
              onChange={(event) => {
                setFilters((current) => ({
                  ...current,
                  page: 1,
                  startDate: event.target.value || null,
                }));
              }}
              type="date"
              value={filters.startDate ?? ""}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <p>{activity.matchingCount} matching records</p>
            {selectedWallet ? (
              <Button
                onClick={() => {
                  void handleDownload(selectedWallet);
                }}
                size="sm"
                variant="outline"
              >
                <Download className="size-4" />
                Download History
              </Button>
            ) : null}
          </div>

          <div className="rounded-xl border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Counterparty</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoadingActivity ? (
                  <TableRow>
                    <TableCell className="py-10 text-center" colSpan={6}>
                      <div className="inline-flex items-center gap-2 text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        Loading transactions
                      </div>
                    </TableCell>
                  </TableRow>
                ) : activity.rows.length ? (
                  activity.rows.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-medium">
                        <div className="space-y-1">
                          <p>{transaction.reference}</p>
                          <p className="text-xs text-muted-foreground">
                            {transaction.description}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p>{transaction.counterparty}</p>
                          <p className="text-xs text-muted-foreground">
                            {transaction.phoneNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{transaction.channel}</TableCell>
                      <TableCell>
                        <StatusBadge value={transaction.status} />
                      </TableCell>
                      <TableCell>
                        {formatTransactionTimestamp(transaction.timestamp)}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatSignedAmount(
                          transaction.amount,
                          transaction.currency,
                          transaction.direction,
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell className="py-10 text-center text-muted-foreground" colSpan={6}>
                      No transactions matched the current filters.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
