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
  resolveWalletKind,
  toCollectionActivityRow,
  toDisbursementActivityRow,
} from "@/features/wallet-view/presenters";
import type {
  WalletActivityResult,
  WalletViewFilters,
} from "@/features/wallet-view/types";
import type { Wallet } from "@/lib/tembo-dashboard";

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

function resolveWalletAccountNo(
  wallets: Wallet[],
  walletIdentifier: string | null,
): string | null {
  if (!walletIdentifier) {
    return null;
  }

  const byAccountNo =
    wallets.find((wallet) => wallet.accountNo === walletIdentifier) ?? null;

  if (byAccountNo) {
    return byAccountNo.accountNo;
  }

  const legacyById =
    wallets.find((wallet) => wallet.id === walletIdentifier) ?? null;

  return legacyById?.accountNo ?? null;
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
  const resolvedDefaultWalletId = resolveWalletAccountNo(wallets, defaultWalletId);
  const resolvedSelectedWalletId = resolveWalletAccountNo(wallets, selectedWalletId);

  React.useEffect(() => {
    if (defaultWalletId && resolvedDefaultWalletId && defaultWalletId !== resolvedDefaultWalletId) {
      writeDefaultWalletId(resolvedDefaultWalletId);
      setDefaultWalletIdState(resolvedDefaultWalletId);
    }
  }, [defaultWalletId, resolvedDefaultWalletId]);

  const selectedWalletIdValue =
    resolvedSelectedWalletId ?? resolvedDefaultWalletId ?? wallets[0]?.accountNo ?? null;
  const selectedWallet =
    wallets.find((wallet) => wallet.accountNo === selectedWalletIdValue) ?? null;
  const selectedWalletKind = selectedWallet ? resolveWalletKind(selectedWallet) : null;

  const collectionQuery =
    selectedWallet &&
    filters.direction !== "debit" &&
    selectedWalletKind !== "disbursement"
      ? buildCollectionActivityQuery(selectedWallet.accountNo, filters)
      : null;

  const disbursementQuery =
    selectedWallet &&
    filters.direction !== "credit" &&
    selectedWalletKind !== "collection"
      ? buildDisbursementActivityQuery(selectedWallet.id, filters)
      : null;

  const collectionsQuery = CollectionQueries.useFetchCollections(
    selectedWallet?.accountNo ?? null,
    collectionQuery,
    { enabled: Boolean(collectionQuery) },
  );

  const disbursementsQuery = DisbursementQueries.useFetchDisbursements(
    selectedWallet?.id ?? null,
    disbursementQuery,
    { enabled: Boolean(disbursementQuery) },
  );

  let activity: WalletActivityResult = createEmptyWalletActivityResult(filters);

  if (selectedWalletKind === "collection" && collectionsQuery.data) {
    activity = {
      matchingCount: collectionsQuery.data.pagination.total,
      page: collectionsQuery.data.pagination.page,
      pageSize: collectionsQuery.data.pagination.limit,
      rows: collectionsQuery.data.collections.map(toCollectionActivityRow),
      totalPages: collectionsQuery.data.pagination.totalPages,
    };
  }

  if (selectedWalletKind === "disbursement" && disbursementsQuery.data) {
    activity = {
      matchingCount: disbursementsQuery.data.pagination.total,
      page: disbursementsQuery.data.pagination.page,
      pageSize: disbursementsQuery.data.pagination.limit,
      rows: disbursementsQuery.data.payouts.map(toDisbursementActivityRow),
      totalPages: disbursementsQuery.data.pagination.totalPages,
    };
  }

  if (selectedWalletKind == null) {
    const collectionCount = collectionsQuery.data?.pagination.total ?? 0;
    const disbursementCount = disbursementsQuery.data?.pagination.total ?? 0;

    if (collectionCount >= disbursementCount && collectionsQuery.data) {
      activity = {
        matchingCount: collectionsQuery.data.pagination.total,
        page: collectionsQuery.data.pagination.page,
        pageSize: collectionsQuery.data.pagination.limit,
        rows: collectionsQuery.data.collections.map(toCollectionActivityRow),
        totalPages: collectionsQuery.data.pagination.totalPages,
      };
    } else if (disbursementsQuery.data) {
      activity = {
        matchingCount: disbursementsQuery.data.pagination.total,
        page: disbursementsQuery.data.pagination.page,
        pageSize: disbursementsQuery.data.pagination.limit,
        rows: disbursementsQuery.data.payouts.map(toDisbursementActivityRow),
        totalPages: disbursementsQuery.data.pagination.totalPages,
      };
    }
  }

  return {
    activity,
    activityError:
      (selectedWalletKind === "collection" ? collectionsQuery.error : null) ??
      (selectedWalletKind === "disbursement" ? disbursementsQuery.error : null) ??
      collectionsQuery.error ??
      disbursementsQuery.error ??
      null,
    defaultWalletId,
    filters,
    isLoadingActivity:
      (selectedWalletKind === "collection" ? collectionsQuery.isLoading : false) ||
      (selectedWalletKind === "disbursement"
        ? disbursementsQuery.isLoading
        : false) ||
      (selectedWalletKind == null &&
        (collectionsQuery.isLoading || disbursementsQuery.isLoading)),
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
