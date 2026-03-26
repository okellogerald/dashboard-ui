"use client";

import * as React from "react";

import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw, WalletCards } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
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
import { WalletQueries, walletQueryKeys } from "@/domains/wallet/queries";
import { WalletTypeBadge } from "@/features/wallet-view/ui/wallet-type-badge";
import { authQueryKeys } from "@/domains/auth/queries";
import { toWalletViewModel } from "@/features/wallet-view/presenters";
import { formatCurrency } from "@/lib/formatters";
import { UserPreferences } from "@/lib/user-preferences";
import type { Wallet } from "@/lib/tembo-dashboard";

export function WalletBalancesView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? [];

  React.useEffect(() => {
    UserPreferences.setDefaultWalletTab("balances");
  }, []);

  function handleSelectWallet(wallet: Wallet) {
    UserPreferences.setDefaultWalletId(wallet.id);
    router.push("/wallets/transactions");
  }

  async function refreshDashboard() {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: authQueryKeys.all }),
      queryClient.invalidateQueries({ queryKey: walletQueryKeys.all }),
    ]);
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
        <CardContent className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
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
            <RefreshCw className="size-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (wallets.length === 0) {
    return (
      <Card>
        <CardContent className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
          <WalletCards className="size-10 text-muted-foreground" />
          <div className="space-y-1">
            <p className="font-medium">No wallets available.</p>
            <p className="text-sm text-muted-foreground">
              There are no wallets linked to this account yet.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="min-h-0 flex-1">
      <CardHeader>
        <CardTitle className="text-lg">All Wallets</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent">
                <TableHead>Account Name</TableHead>
                <TableHead>Account No</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Country</TableHead>
                <TableHead className="text-right">Balance</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wallets.map((wallet) => {
                const vm = toWalletViewModel(wallet);
                return (
                  <TableRow
                    className="cursor-pointer"
                    key={wallet.id}
                    onClick={() => {
                      handleSelectWallet(wallet);
                    }}
                  >
                    <TableCell className="font-medium">
                      {wallet.accountName}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {wallet.accountNo}
                    </TableCell>
                    <TableCell>
                      <WalletTypeBadge wallet={wallet} />
                    </TableCell>
                    <TableCell>
                      <span className="mr-1.5">{vm.flag}</span>
                      {vm.country}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(
                        wallet.balance.numericValue,
                        wallet.currency,
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
