"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import { DisbursementHistoryFiltersSheet } from "@/app/(dashboard)/wallets/_components/disbursement-history/disbursement-history-filters-sheet";
import { DisbursementHistoryTable } from "@/app/(dashboard)/wallets/_components/disbursement-history/disbursement-history-table";
import { useDisbursementHistory } from "@/app/(dashboard)/wallets/_components/disbursement-history/use-disbursement-history";
import type { WalletHistoryView } from "@/app/(dashboard)/wallets/_components/wallet-history-view";
import { Flow, useFlow } from "@/flows";

type DisbursementTransactionHistoryProps = {
  onViewChange: (view: WalletHistoryView) => void;
  view: WalletHistoryView;
  wallet: Wallet;
};

export function DisbursementTransactionHistory({
  onViewChange,
  view,
  wallet,
}: DisbursementTransactionHistoryProps) {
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
  } = useDisbursementHistory(wallet);

  return (
    <>
      <DisbursementHistoryTable
        activeFilterCount={activeFilterCount}
        history={history}
        historyError={historyError}
        isFetchingHistory={isFetchingHistory}
        onClearFilters={clearFilters}
        onDownloadHistory={() => {
          startFlow(Flow.DownloadDisbursementHistory, {
            filters,
            wallet,
          });
        }}
        onOpenFilters={openFiltersPanel}
        onLimitChange={setLimit}
        onOpenTransaction={(transaction) => {
          startFlow(Flow.DisbursementTransactionDetails, {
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
      <DisbursementHistoryFiltersSheet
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
