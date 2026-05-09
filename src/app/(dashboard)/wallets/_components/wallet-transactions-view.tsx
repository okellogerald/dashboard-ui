"use client";

import * as React from "react";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw, WalletCards } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
} from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { authQueryKeys } from "@/domains/auth/queries";
import { collectionQueryKeys } from "@/domains/collection/queries";
import { disbursementQueryKeys } from "@/domains/disbursement/queries";
import { walletQueryKeys } from "@/domains/wallet/queries";
import {
  getWalletKind,
  INITIAL_WALLET_VIEW_FILTERS,
} from "@/shared/lib/wallet-view/presenters";
import { WalletActivityTable } from "@/app/(dashboard)/wallets/_components/wallet-activity-table";
import { WalletFiltersSheet } from "@/app/(dashboard)/wallets/_components/wallet-filters-sheet";
import { WalletInfoSection } from "@/app/(dashboard)/wallets/_components/wallet-info-section";
import {
  getActiveFilterCount,
  getChannelOptions,
  getStatusOptions,
  sanitizeWalletFilters,
} from "@/app/(dashboard)/wallets/_components/wallet-view-utils";
import { useWalletActivity } from "@/app/(dashboard)/wallets/_components/use-wallet-activity";
import { useWalletSelection } from "@/app/(dashboard)/wallets/_components/use-wallet-selection";
import { Flow, useFlow } from "@/flows";
import type {
  WalletViewFilters,
} from "@/shared/lib/wallet-view/types";

export function WalletTransactionsView() {
  const queryClient = useQueryClient();
  const { startFlow } = useFlow();
  const {
    defaultWalletId,
    selectWallet,
    selectedWallet,
    setDefaultWallet,
    wallets,
    walletsQuery,
  } = useWalletSelection();
  const [filters, setFilters] = React.useState<WalletViewFilters>(
    INITIAL_WALLET_VIEW_FILTERS,
  );
  const [draftFilters, setDraftFilters] = React.useState<WalletViewFilters>(
    INITIAL_WALLET_VIEW_FILTERS,
  );
  const [isFiltersOpen, setIsFiltersOpen] = React.useState(false);
  const { activity, activityError, isLoadingActivity } = useWalletActivity(
    selectedWallet,
    filters,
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
    setIsFiltersOpen(true);
  }

  function closeFiltersPanel() {
    setIsFiltersOpen(false);
  }

  function resetFilters() {
    setDraftFilters(INITIAL_WALLET_VIEW_FILTERS);
    setFilters(INITIAL_WALLET_VIEW_FILTERS);
    closeFiltersPanel();
  }

  function applyFilters() {
    setFilters({
      ...draftFilters,
      direction: "all",
      page: 1,
    });
    closeFiltersPanel();
  }

  function handleSelectWallet(walletId: string) {
    selectWallet(walletId);
    setFilters(INITIAL_WALLET_VIEW_FILTERS);
  }

  function handleSetDefaultWallet() {
    if (!selectedWallet) {
      return;
    }

    setDefaultWallet(selectedWallet.id);
    toast.success(`${selectedWallet.accountName} set as default wallet.`);
  }

  React.useEffect(() => {
    setFilters((current) => sanitizeWalletFilters(current, selectedWallet));
    setDraftFilters((current) => sanitizeWalletFilters(current, selectedWallet));
  }, [selectedWallet]);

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
            <RefreshCw className={isRefreshing ? "size-4 animate-spin" : "size-4"} />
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
    <>
      <Card className="flex min-h-0 flex-1 flex-col">
        <WalletInfoSection
          defaultWalletId={defaultWalletId}
          onChangeWallet={() => {
            startFlow(Flow.ChangeWallet, {
              defaultWalletId,
              onSelectWallet: handleSelectWallet,
              selectedWalletId: selectedWallet?.id ?? null,
              wallets,
            });
          }}
          onDownloadStatement={() => {
            if (selectedWallet) {
              startFlow(Flow.DownloadStatement, {
                wallet: selectedWallet,
              });
            }
          }}
          onSetDefaultWallet={handleSetDefaultWallet}
          onViewInfo={() => {
            if (selectedWallet) {
              startFlow(Flow.WalletInfo, {
                wallet: selectedWallet,
              });
            }
          }}
          selectedWallet={selectedWallet}
          walletsCount={wallets.length}
        />
        <Separator className="shrink-0" />
        <WalletActivityTable
          activeFilterCount={activeFilterCount}
          activity={activity}
          activityError={activityError}
          amountCurrency={selectedWallet?.currency ?? null}
          canDownload={Boolean(selectedWallet)}
          isLoadingActivity={isLoadingActivity}
          onClearFilters={() => {
            setFilters(INITIAL_WALLET_VIEW_FILTERS);
          }}
          onDownloadHistory={() => {
            if (selectedWallet) {
              startFlow(Flow.DownloadHistory, {
                filters,
                kind: getWalletKind(selectedWallet),
                wallet: selectedWallet,
              });
            }
          }}
          onOpenFilters={openFiltersPanel}
          onRefresh={() => {
            void refreshDashboard();
          }}
          onOpenTransaction={(transaction) => {
            startFlow(Flow.TransactionDetails, {
              transaction,
              walletCurrency: selectedWallet?.currency ?? null,
            });
          }}
          onPageChange={(page) => {
            setFilters((current) => ({
              ...current,
              page,
            }));
          }}
          onRetry={() => {
            void refreshDashboard();
          }}
        />
      </Card>
      <WalletFiltersSheet
        channelOptions={channelOptions}
        draftFilters={draftFilters}
        onApply={applyFilters}
        onClose={closeFiltersPanel}
        onReset={resetFilters}
        open={isFiltersOpen}
        setDraftFilters={setDraftFilters}
        statusOptions={statusOptions}
      />
    </>
  );
}
