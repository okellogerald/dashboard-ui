"use client";

import * as React from "react";

import { CollectionQueries } from "@/domains/collection/queries";
import { DisbursementQueries } from "@/domains/disbursement/queries";
import { WalletQueries } from "@/domains/wallet/queries";
import type { Wallet } from "@/lib/tembo-dashboard";
import {
  buildCollectionActivityQuery,
  buildDisbursementActivityQuery,
  createEmptyWalletActivityResult,
  INITIAL_WALLET_VIEW_FILTERS,
  toCollectionActivityRow,
  toDisbursementActivityRow,
} from "@/features/wallet-view/presenters";
import type {
  WalletActivityResult,
  WalletViewFilters,
} from "@/features/wallet-view/types";

export function useWalletView() {
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const collectionDownload = CollectionQueries.useDownloadHistory();
  const disbursementDownload = DisbursementQueries.useDownloadHistory();

  const [selectedWalletId, setSelectedWalletId] = React.useState<string | null>(
    null,
  );
  const [filters, setFilters] = React.useState<WalletViewFilters>(
    INITIAL_WALLET_VIEW_FILTERS,
  );

  const wallets = walletsQuery.data ?? [];
  const selectedWalletIdValue = selectedWalletId ?? wallets[0]?.accountNo ?? null;
  const selectedWallet =
    wallets.find((wallet) => wallet.accountNo === selectedWalletIdValue) ?? null;

  const collectionQuery =
    selectedWallet?.isCollectionWallet() && filters.direction !== "debit"
      ? buildCollectionActivityQuery(selectedWallet, filters)
      : null;

  const disbursementQuery =
    selectedWallet?.isDisbursementWallet() && filters.direction !== "credit"
      ? buildDisbursementActivityQuery(selectedWallet, filters)
      : null;

  const collectionsQuery = CollectionQueries.useFetchCollections(collectionQuery, {
    enabled: Boolean(collectionQuery),
  });

  const disbursementsQuery = DisbursementQueries.useFetchDisbursements(
    disbursementQuery,
    {
      enabled: Boolean(disbursementQuery),
    },
  );

  let activity: WalletActivityResult = createEmptyWalletActivityResult(filters);

  if (selectedWallet?.isCollectionWallet() && collectionsQuery.data) {
    activity = {
      matchingCount: collectionsQuery.data.pagination.total,
      page: collectionsQuery.data.pagination.page,
      pageSize: collectionsQuery.data.pagination.limit,
      rows: collectionsQuery.data.collections.map(toCollectionActivityRow),
      totalPages: collectionsQuery.data.pagination.totalPages,
    };
  }

  if (selectedWallet?.isDisbursementWallet() && disbursementsQuery.data) {
    activity = {
      matchingCount: disbursementsQuery.data.pagination.total,
      page: disbursementsQuery.data.pagination.page,
      pageSize: disbursementsQuery.data.pagination.limit,
      rows: disbursementsQuery.data.payouts.map(toDisbursementActivityRow),
      totalPages: disbursementsQuery.data.pagination.totalPages,
    };
  }

  async function downloadWalletHistory(wallet: Wallet) {
    if (wallet.isCollectionWallet()) {
      await collectionDownload.mutateAsync(
        buildCollectionActivityQuery(wallet, filters),
      );
      return;
    }

    await disbursementDownload.mutateAsync(
      buildDisbursementActivityQuery(wallet, filters),
    );
  }

  return {
    activity,
    activityError:
      (selectedWallet?.isCollectionWallet() ? collectionsQuery.error : null) ??
      (selectedWallet?.isDisbursementWallet() ? disbursementsQuery.error : null) ??
      null,
    downloadWalletHistory,
    filters,
    isDownloading:
      collectionDownload.isPending || disbursementDownload.isPending,
    isLoadingActivity:
      (selectedWallet?.isCollectionWallet() ? collectionsQuery.isLoading : false) ||
      (selectedWallet?.isDisbursementWallet()
        ? disbursementsQuery.isLoading
        : false),
    selectWallet(walletId: string) {
      setSelectedWalletId(walletId);
      setFilters(INITIAL_WALLET_VIEW_FILTERS);
    },
    selectedWallet,
    setFilters,
    wallets,
    walletsQuery,
  };
}
