"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import { WalletQueries } from "@/domains/wallet/queries";
import { useDownloadCollectionHistory } from "@/flows/download-collection-history";
import { useViewCollectionDetails } from "@/flows/view-collection-details";
import { PageTopbar } from "@/shared/components/page-topbar";
import { Card } from "@/shared/components/ui/card";
import { getWalletKind } from "@/shared/lib/wallet-view/presenters";
import { CollectionHistoryFiltersSheet } from "./components/collections-filters-sheet";
import { CollectionsTable } from "./components/collections-table";
import { useCollections } from "./hooks/use-collections";

const EMPTY_WALLETS: Wallet[] = [];

export function CollectionsView() {
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? EMPTY_WALLETS;
  const collectionWallets = React.useMemo(
    () => wallets.filter((wallet) => getWalletKind(wallet) === "collection"),
    [wallets],
  );

  const downloadCollectionHistory = useDownloadCollectionHistory();
  const viewCollectionDetails = useViewCollectionDetails();

  const {
    activeFilterCount,
    applyFilters,
    clearFilters,
    closeFiltersPanel,
    draftFilters,
    filters,
    history,
    historyError,
    isFetchingHistory,
    isFiltersOpen,
    openFiltersPanel,
    refreshHistory,
    resetFilters,
    setDraftFilters,
    setLimit,
    setPage,
  } = useCollections();

  // Resolve the applied wallet filter (if any) for download scope + currency.
  const selectedWallet =
    collectionWallets.find((wallet) => wallet.id === filters.walletId) ?? undefined;

  return (
    <>
      <PageTopbar meta={<span>Incoming payments to your wallets</span>} title="Collections" />
      <div className="flex flex-1 flex-col overflow-visible p-4">
        <Card className="flex min-h-0 flex-1 flex-col shadow-[var(--card-glow)]">
          <CollectionsTable
            activeFilterCount={activeFilterCount}
            history={history}
            historyError={historyError}
            isFetchingHistory={isFetchingHistory}
            onClearFilters={clearFilters}
            onDownloadHistory={() => {
              void downloadCollectionHistory.start({
                filters,
                wallet: selectedWallet,
                wallets: collectionWallets,
              });
            }}
            onLimitChange={setLimit}
            onOpenFilters={openFiltersPanel}
            onOpenTransaction={(transaction) => {
              void viewCollectionDetails.start({
                transaction,
                walletCurrency: transaction.currencyCode,
              });
            }}
            onPageChange={setPage}
            onRefresh={() => {
              void refreshHistory();
            }}
            onRetry={() => {
              void refreshHistory();
            }}
            walletCurrency={selectedWallet?.currency ?? null}
          />
        </Card>
      </div>
      <CollectionHistoryFiltersSheet
        draftFilters={draftFilters}
        onApply={applyFilters}
        onClose={closeFiltersPanel}
        onReset={resetFilters}
        open={isFiltersOpen}
        setDraftFilters={setDraftFilters}
        wallets={collectionWallets}
      />
    </>
  );
}
