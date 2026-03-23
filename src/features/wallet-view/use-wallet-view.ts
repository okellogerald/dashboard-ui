"use client";

import * as React from "react";

import { CollectionQueries } from "@/domains/collection/queries";
import { DisbursementQueries } from "@/domains/disbursement/queries";
import { WalletQueries } from "@/domains/wallet/queries";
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

const DEFAULT_WALLET_KEY = "temboplus.default-wallet";

function readDefaultWalletId(): string | null {
  try {
    return window.localStorage.getItem(DEFAULT_WALLET_KEY);
  } catch {
    return null;
  }
}

function writeDefaultWalletId(walletId: string | null) {
  try {
    if (walletId) {
      window.localStorage.setItem(DEFAULT_WALLET_KEY, walletId);
    } else {
      window.localStorage.removeItem(DEFAULT_WALLET_KEY);
    }
  } catch {
    // localStorage unavailable
  }
}

export function useWalletView() {
  const walletsQuery = WalletQueries.useFetchAllWallets();

  const [defaultWalletId, setDefaultWalletIdState] = React.useState<string | null>(null);
  const [selectedWalletId, setSelectedWalletId] = React.useState<string | null>(
    null,
  );
  const [filters, setFilters] = React.useState<WalletViewFilters>(
    INITIAL_WALLET_VIEW_FILTERS,
  );

  React.useEffect(() => {
    setDefaultWalletIdState(readDefaultWalletId());
  }, []);

  const wallets = walletsQuery.data ?? [];
  const selectedWalletIdValue =
    selectedWalletId ?? defaultWalletId ?? wallets[0]?.accountNo ?? null;
  const selectedWallet =
    wallets.find((wallet) => wallet.accountNo === selectedWalletIdValue) ?? null;

  const collectionQuery =
    selectedWallet?.isCollectionWallet() && filters.direction !== "debit"
      ? buildCollectionActivityQuery(selectedWallet.accountNo, filters)
      : null;

  const disbursementQuery =
    selectedWallet?.isDisbursementWallet() && filters.direction !== "credit"
      ? buildDisbursementActivityQuery(selectedWallet.accountNo, filters)
      : null;

  const collectionsQuery = CollectionQueries.useFetchCollections(
    selectedWallet?.accountNo ?? null,
    collectionQuery,
    { enabled: Boolean(collectionQuery) },
  );

  const disbursementsQuery = DisbursementQueries.useFetchDisbursements(
    selectedWallet?.accountNo ?? null,
    disbursementQuery,
    { enabled: Boolean(disbursementQuery) },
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

  return {
    activity,
    activityError:
      (selectedWallet?.isCollectionWallet() ? collectionsQuery.error : null) ??
      (selectedWallet?.isDisbursementWallet() ? disbursementsQuery.error : null) ??
      null,
    defaultWalletId,
    filters,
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
    setDefaultWallet(walletId: string) {
      writeDefaultWalletId(walletId);
      setDefaultWalletIdState(walletId);
    },
    setFilters,
    wallets,
    walletsQuery,
  };
}
