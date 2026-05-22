"use client";

import { Flow, useFlow } from "@/flows";
import { CollectionHistoryTable } from "@/app/(dashboard)/wallets/_components/collection-history/collection-history-table";
import { CollectionHistoryFiltersSheet } from "@/app/(dashboard)/wallets/_components/collection-history/collection-history-filters-sheet";
import { useCollectionHistory } from "@/app/(dashboard)/wallets/_components/collection-history/use-collection-history";
import type { WalletHistoryView } from "@/app/(dashboard)/wallets/_components/wallet-history-view";
import type { Wallet } from "@temboplus/tembo-dashboard";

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
  const { startFlow } = useFlow();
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
          startFlow(Flow.DownloadCollectionHistory, {
            filters,
            wallet,
          });
        }}
        onOpenFilters={openFiltersPanel}
        onLimitChange={setLimit}
        onOpenTransaction={(transaction) => {
          startFlow(Flow.CollectionTransactionDetails, {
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
