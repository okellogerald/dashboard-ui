"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import { WalletQueries } from "@/domains/wallet/queries";
import { useDownloadDisbursementHistory } from "@/flows/download-disbursement-history";
import { useViewDisbursementDetails } from "@/flows/view-disbursement-details";
import { PageTopbar } from "@/shared/components/page-topbar";
import { Card } from "@/shared/components/ui/card";
import { getWalletKind } from "@/shared/lib/wallet-view/presenters";
import { DisbursementHistoryFiltersSheet } from "./components/disbursements-filters-sheet";
import { DisbursementsTable } from "./components/disbursements-table";
import { useDisbursements } from "./hooks/use-disbursements";

const EMPTY_WALLETS: Wallet[] = [];

export function DisbursementsView() {
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? EMPTY_WALLETS;
  const disbursementWallets = React.useMemo(
    () => wallets.filter((wallet) => getWalletKind(wallet) === "disbursement"),
    [wallets],
  );

  const downloadDisbursementHistory = useDownloadDisbursementHistory();
  const viewDisbursementDetails = useViewDisbursementDetails();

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
  } = useDisbursements();

  // Resolve the applied wallet filter (if any) for download scope + currency.
  const selectedWallet =
    disbursementWallets.find((wallet) => wallet.id === filters.walletId) ?? undefined;

  return (
    <>
      <PageTopbar meta={<span>Outgoing payments from your wallets</span>} title="Disbursements" />
      <div className="flex flex-1 flex-col overflow-visible p-4">
        <Card className="flex min-h-0 flex-1 flex-col shadow-[var(--card-glow)]">
          <DisbursementsTable
            activeFilterCount={activeFilterCount}
            history={history}
            historyError={historyError}
            isFetchingHistory={isFetchingHistory}
            onClearFilters={clearFilters}
            onDownloadHistory={() => {
              void downloadDisbursementHistory.start({
                filters,
                wallet: selectedWallet,
                wallets: disbursementWallets,
              });
            }}
            onLimitChange={setLimit}
            onOpenFilters={openFiltersPanel}
            onOpenTransaction={(transaction) => {
              void viewDisbursementDetails.start({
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
      <DisbursementHistoryFiltersSheet
        draftFilters={draftFilters}
        onApply={applyFilters}
        onClose={closeFiltersPanel}
        onReset={resetFilters}
        open={isFiltersOpen}
        setDraftFilters={setDraftFilters}
        wallets={disbursementWallets}
      />
    </>
  );
}
