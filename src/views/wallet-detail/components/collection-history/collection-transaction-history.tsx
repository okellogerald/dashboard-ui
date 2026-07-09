"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import { useDownloadCollectionHistory } from "@/flows/download-collection-history";
import { useViewCollectionDetails } from "@/flows/view-collection-details";
import { useCollectionHistory } from "../../hooks/use-collection-history";
import type { WalletHistoryView } from "../../types";
import { CollectionHistoryFiltersSheet } from "./collection-history-filters-sheet";
import { CollectionHistoryTable } from "./collection-history-table";

type CollectionTransactionHistoryProps = {
  onViewChange: (view: WalletHistoryView) => void;
  view: WalletHistoryView;
  wallet: Wallet;
};

export function CollectionTransactionHistory({
  onViewChange,
  view,
  wallet,
}: CollectionTransactionHistoryProps) {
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
  } = useCollectionHistory(wallet);

  return (
    <>
      <CollectionHistoryTable
        activeFilterCount={activeFilterCount}
        history={history}
        historyError={historyError}
        isFetchingHistory={isFetchingHistory}
        onClearFilters={clearFilters}
        onDownloadHistory={() => {
          void downloadCollectionHistory.start({
            filters,
            wallet,
          });
        }}
        onOpenFilters={openFiltersPanel}
        onLimitChange={setLimit}
        onOpenTransaction={(transaction) => {
          void viewCollectionDetails.start({
            transaction,
            walletCurrency: wallet.currency,
          });
        }}
        onPageChange={setPage}
        onRefresh={() => {
          void refreshHistory();
        }}
        onRetry={() => {
          void refreshHistory();
        }}
        onViewChange={onViewChange}
        view={view}
        walletCurrency={wallet.currency}
      />
      <CollectionHistoryFiltersSheet
        draftFilters={draftFilters}
        onApply={applyFilters}
        onClose={closeFiltersPanel}
        onReset={resetFilters}
        open={isFiltersOpen}
        setDraftFilters={setDraftFilters}
      />
    </>
  );
}
