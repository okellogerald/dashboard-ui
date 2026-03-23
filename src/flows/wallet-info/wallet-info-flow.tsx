"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { WalletQueries } from "@/domains/wallet/queries";
import { formatCurrency } from "@/lib/formatters";
import { useFlow, type FlowPropsMap, Flow } from "@/lib/flows";
import type { Wallet, WalletInfo } from "@/lib/tembo-dashboard";
import { toWalletViewModel } from "@/features/wallet-view/presenters";

type Props = FlowPropsMap[Flow.WalletInfo];

type DetailItem = {
  label: string;
  value: React.ReactNode;
};

function resolveText(value: string | null | undefined) {
  if (!value) {
    return "\u2014";
  }

  const trimmed = value.trim();
  return trimmed ? trimmed : "\u2014";
}

function renderWalletInfoItems(
  wallet: Wallet,
  balance: WalletInfo | null,
): DetailItem[] {
  const viewModel = toWalletViewModel(wallet);

  return [
    { label: "Account Name", value: wallet.accountName },
    { label: "Type", value: viewModel.typeLabel },
    {
      label: "Country",
      value: `${viewModel.flag} ${viewModel.country}`,
    },
    {
      label: "Account Number",
      value: (
        <span className="font-mono text-xs">{wallet.accountNo}</span>
      ),
    },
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
        ? formatCurrency(
            balance.currentBalance.numericValue,
            balance.currencyCode,
          )
        : "\u2014",
    },
    {
      label: "Actual Balance",
      value: balance
        ? formatCurrency(
            balance.actualBalance.numericValue,
            balance.currencyCode,
          )
        : "\u2014",
    },
    { label: "Account Status", value: resolveText(balance?.accountStatus) },
  ];
}

export default function WalletInfoFlow({ walletId }: Props) {
  const { closeFlow } = useFlow();

  const walletsQuery = WalletQueries.useFetchAllWallets();

  const wallet =
    walletsQuery.data?.find((w) => w.id === walletId || w.accountNo === walletId) ?? null;

  const walletInfoQuery = WalletQueries.useFetchWalletInfo(wallet?.accountNo ?? null, {
    enabled: Boolean(wallet),
  });
  const walletBalanceQuery = WalletQueries.useFetchWalletBalance(wallet?.accountNo ?? null, {
    enabled: Boolean(wallet),
  });

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Wallet Information</SheetTitle>
        <SheetDescription>
          {wallet ? wallet.accountName : "Selected wallet"}
        </SheetDescription>
      </SheetHeader>
      <SheetBody className="space-y-5">
        {walletInfoQuery.isLoading || walletBalanceQuery.isLoading ? (
          <div className="flex min-h-[12rem] items-center justify-center">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : wallet ? (
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Overview</h3>
            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {renderWalletInfoItems(
                walletInfoQuery.data ?? wallet,
                walletBalanceQuery.data ?? null,
              ).map((item) => (
                <div className="space-y-1" key={item.label}>
                  <p className="text-xs font-medium text-muted-foreground">
                    {item.label}
                  </p>
                  <div className="text-sm text-foreground">{item.value}</div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <p className="text-sm text-muted-foreground">
            Wallet information is unavailable.
          </p>
        )}
      </SheetBody>
      <SheetFooter>
        <Button onClick={closeFlow} variant="outline">
          Close
        </Button>
      </SheetFooter>
    </div>
  );
}
