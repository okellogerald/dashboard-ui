import { CollectionQueries } from "@/domains/collection/queries";
import { DisbursementQueries } from "@/domains/disbursement/queries";
import {
  buildCollectionActivityQuery,
  buildDisbursementActivityQuery,
  createEmptyWalletActivityResult,
  getWalletKind,
  toCollectionActivityRow,
  toDisbursementActivityRow,
} from "@/shared/lib/wallet-view/presenters";
import type {
  WalletActivityResult,
  WalletViewFilters,
} from "@/shared/lib/wallet-view/types";
import type { Wallet } from "@temboplus/tembo-dashboard";

type CollectionActivityData = NonNullable<
  ReturnType<typeof CollectionQueries.useFetchCollections>["data"]
>;

type DisbursementActivityData = NonNullable<
  ReturnType<typeof DisbursementQueries.useFetchDisbursements>["data"]
>;

function toCollectionActivityResult(
  data: CollectionActivityData,
): WalletActivityResult {
  return {
    kind: "collection",
    matchingCount: data.pagination.total,
    page: data.pagination.page,
    pageSize: data.pagination.limit,
    rows: data.collections.map(toCollectionActivityRow),
    totalPages: data.pagination.totalPages,
  };
}

function toDisbursementActivityResult(
  data: DisbursementActivityData,
): WalletActivityResult {
  return {
    kind: "disbursement",
    matchingCount: data.pagination.total,
    page: data.pagination.page,
    pageSize: data.pagination.limit,
    rows: data.payouts.map(toDisbursementActivityRow),
    totalPages: data.pagination.totalPages,
  };
}

export function useWalletActivity(
  selectedWallet: Wallet | null,
  filters: WalletViewFilters,
) {
  const selectedWalletKind = selectedWallet
    ? getWalletKind(selectedWallet)
    : null;

  const collectionQuery =
    selectedWallet &&
    selectedWalletKind === "collection" &&
    filters.direction !== "debit"
      ? buildCollectionActivityQuery(selectedWallet.id, filters)
      : null;

  const disbursementQuery =
    selectedWallet &&
    selectedWalletKind === "disbursement" &&
    filters.direction !== "credit"
      ? buildDisbursementActivityQuery(selectedWallet.id, filters)
      : null;

  const collectionsQuery = CollectionQueries.useFetchCollections(
    selectedWallet?.id ?? null,
    collectionQuery,
    { enabled: Boolean(collectionQuery) },
  );

  const disbursementsQuery = DisbursementQueries.useFetchDisbursements(
    selectedWallet?.id ?? null,
    disbursementQuery,
    { enabled: Boolean(disbursementQuery) },
  );

  let activity = createEmptyWalletActivityResult(filters, selectedWalletKind);

  if (selectedWalletKind === "collection" && collectionsQuery.data) {
    activity = toCollectionActivityResult(collectionsQuery.data);
  }

  if (selectedWalletKind === "disbursement" && disbursementsQuery.data) {
    activity = toDisbursementActivityResult(disbursementsQuery.data);
  }

  const activityError =
    (selectedWalletKind === "collection" ? collectionsQuery.error : null) ??
    (selectedWalletKind === "disbursement" ? disbursementsQuery.error : null) ??
    null;

  return {
    activity,
    activityError,
    isLoadingActivity:
      (selectedWalletKind === "collection" && collectionsQuery.isLoading) ||
      (selectedWalletKind === "disbursement" && disbursementsQuery.isLoading),
    walletKind: selectedWalletKind,
  };
}
