"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import { Flow, useFlow } from "@/flows";
import { useDisbursementHistory } from "../../hooks/use-disbursement-history";
import type { WalletHistoryView } from "../../types";
import { DisbursementHistoryFiltersSheet } from "./disbursement-history-filters-sheet";
import { DisbursementHistoryTable } from "./disbursement-history-table";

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
