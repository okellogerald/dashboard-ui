"use client";

import * as React from "react";

import { CollectionQueries } from "@/domains/collection/queries";
import {
  INITIAL_COLLECTION_HISTORY_FILTERS,
  buildCollectionHistoryQuery,
  createEmptyCollectionHistoryResult,
  getCollectionHistoryActiveFilterCount,
  toCollectionHistoryResult,
  type CollectionHistoryFilters,
} from "@/domains/collection/history";
import type { Wallet } from "@temboplus/tembo-dashboard";
import { useTimezone } from "@/shared/lib/timezone";

export function useCollectionHistory(wallet: Wallet) {
  const [timezone] = useTimezone();
  const [filters, setFilters] = React.useState<CollectionHistoryFilters>(
    INITIAL_COLLECTION_HISTORY_FILTERS,
  );
  const [draftFilters, setDraftFilters] =
    React.useState<CollectionHistoryFilters>(
      INITIAL_COLLECTION_HISTORY_FILTERS,
    );
  const [isFiltersOpen, setIsFiltersOpen] = React.useState(false);

  const historyQuery = React.useMemo(
    () => buildCollectionHistoryQuery(wallet.id, filters, timezone),
    [wallet.id, filters, timezone],
  );

  const collectionsQuery = CollectionQueries.useFetchCollections(
    wallet.id,
    historyQuery,
  );

  const history = React.useMemo(() => {
    if (!collectionsQuery.data) {
      return createEmptyCollectionHistoryResult(filters);
    }

    return toCollectionHistoryResult(collectionsQuery.data);
  }, [collectionsQuery.data, filters]);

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
    setDraftFilters(INITIAL_COLLECTION_HISTORY_FILTERS);
    setFilters(INITIAL_COLLECTION_HISTORY_FILTERS);
    closeFiltersPanel();
  }

  function clearFilters() {
    setFilters(INITIAL_COLLECTION_HISTORY_FILTERS);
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
    await collectionsQuery.refetch();
  }

  return {
    activeFilterCount: getCollectionHistoryActiveFilterCount(filters),
    applyFilters,
    clearFilters,
    closeFiltersPanel,
    draftFilters,
    filters,
    history,
    historyError: collectionsQuery.error,
    isFetchingHistory: collectionsQuery.isFetching,
    isFiltersOpen,
    openFiltersPanel,
    refreshHistory,
    resetFilters,
    setDraftFilters,
    setLimit,
    setPage,
  };
}
