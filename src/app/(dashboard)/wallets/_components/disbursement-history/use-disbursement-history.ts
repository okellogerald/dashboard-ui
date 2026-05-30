"use client";

import * as React from "react";

import { DisbursementQueries } from "@/domains/disbursement/queries";
import {
  INITIAL_DISBURSEMENT_HISTORY_FILTERS,
  buildDisbursementHistoryQuery,
  createEmptyDisbursementHistoryResult,
  getDisbursementHistoryActiveFilterCount,
  toDisbursementHistoryResult,
  type DisbursementHistoryFilters,
} from "@/domains/disbursement/history";
import type { Wallet } from "@temboplus/tembo-dashboard";
import { useTimezone } from "@/shared/lib/timezone";

export function useDisbursementHistory(wallet: Wallet) {
  const [timezone] = useTimezone();
  const [filters, setFilters] = React.useState<DisbursementHistoryFilters>(
    INITIAL_DISBURSEMENT_HISTORY_FILTERS,
  );
  const [draftFilters, setDraftFilters] =
    React.useState<DisbursementHistoryFilters>(
      INITIAL_DISBURSEMENT_HISTORY_FILTERS,
    );
  const [isFiltersOpen, setIsFiltersOpen] = React.useState(false);

  const historyQuery = React.useMemo(
    () => buildDisbursementHistoryQuery(wallet.id, filters, timezone),
    [wallet.id, filters, timezone],
  );

  const disbursementsQuery = DisbursementQueries.useFetchDisbursements(
    wallet.id,
    historyQuery,
  );

  const history = React.useMemo(() => {
    if (!disbursementsQuery.data) {
      return createEmptyDisbursementHistoryResult(filters);
    }

    return toDisbursementHistoryResult(disbursementsQuery.data);
  }, [disbursementsQuery.data, filters]);

  function openFiltersPanel() {
    setDraftFilters(filters);
    setIsFiltersOpen(true);
  }

  function closeFiltersPanel() {
    setIsFiltersOpen(false);
  }

  function applyFilters() {
    setFilters({
      ...draftFilters,
      page: 1,
    });
    closeFiltersPanel();
  }

  function resetFilters() {
    setDraftFilters(INITIAL_DISBURSEMENT_HISTORY_FILTERS);
    setFilters(INITIAL_DISBURSEMENT_HISTORY_FILTERS);
    closeFiltersPanel();
  }

  function clearFilters() {
    setFilters(INITIAL_DISBURSEMENT_HISTORY_FILTERS);
  }

  function setPage(page: number) {
    setFilters((current) => ({
      ...current,
      page,
    }));
  }

  function setLimit(limit: number) {
    setFilters((current) => ({
      ...current,
      limit,
      page: 1,
    }));
  }

  async function refreshHistory() {
    await disbursementsQuery.refetch();
  }

  return {
    activeFilterCount: getDisbursementHistoryActiveFilterCount(filters),
    applyFilters,
    clearFilters,
    closeFiltersPanel,
    draftFilters,
    filters,
    history,
    historyError: disbursementsQuery.error,
    isFetchingHistory: disbursementsQuery.isFetching,
    isFiltersOpen,
    openFiltersPanel,
    refreshHistory,
    resetFilters,
    setDraftFilters,
    setLimit,
    setPage,
  };
}
