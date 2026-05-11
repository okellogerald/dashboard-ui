import {
  CollectionQuery,
  PayoutQuery,
  type Collection,
  type Payout,
  type Wallet,
} from "@temboplus/tembo-dashboard";

import type {
  CollectionWalletActivityRow,
  DisbursementWalletActivityRow,
  WalletActivityResult,
  WalletKind,
  WalletStatusCategory,
  WalletViewFilters,
  WalletViewModel,
} from "@/shared/lib/wallet-view/types";
import { parseDateInput } from "../date";
import { endOfDay, startOfDay } from "date-fns";

export const WALLET_HISTORY_DOWNLOAD_LIMIT = 10_000;

export const INITIAL_WALLET_VIEW_FILTERS: WalletViewFilters = {
  channel: "",
  dateFilterMode: "between",
  direction: "all",
  endDate: null,
  id: "",
  msisdn: "",
  page: 1,
  pageSize: 10,
  reference: "",
  startDate: null,
  status: "Any Status",
};

export function resolveWalletKind(wallet: Wallet): WalletKind {
  const walletType = wallet.type.trim().toLowerCase();

  if (walletType.includes("collection")) {
    return "collection";
  }

  return "disbursement";
}

export function getWalletKind(wallet: Wallet): WalletKind {
  const walletType = wallet.type.trim().toLowerCase();

  if (walletType.includes("collection")) {
    return "collection";
  }

  return "disbursement";
}

export function toWalletViewModel(wallet: Wallet): WalletViewModel {
  const kind = getWalletKind(wallet);

  return {
    country: wallet.countryCode,
    flag: wallet.countryCode,
    kind,
    typeLabel: kind === "collection" ? "Collection" : "Disbursement",
    wallet,
  };
}

export function createEmptyWalletActivityResult(
  filters: WalletViewFilters,
  kind: WalletKind | null = null,
): WalletActivityResult {
  return {
    kind,
    matchingCount: 0,
    page: filters.page,
    pageSize: filters.pageSize,
    rows: [],
    totalPages: 0,
  };
}

type QueryDateRange = {
  endDate: string | null;
  startDate: string | null;
};

function toQueryStart(value: string | null) {
  const parsed = parseDateInput(value);
  return parsed ? startOfDay(parsed).toISOString() : undefined;
}

function toQueryEnd(value: string | null) {
  const parsed = parseDateInput(value);
  return parsed ? endOfDay(parsed).toISOString() : undefined;
}

function sanitizeMsisdn(value: string) {
  return value.replace(/^\+/, "").replace(/\D/g, "");
}

function applyCollectionQueryFilters(
  query: CollectionQuery,
  filters: WalletViewFilters,
  dateRange: QueryDateRange,
) {
  const startDate = toQueryStart(dateRange.startDate);
  const endDate = toQueryEnd(dateRange.endDate);

  if (startDate || endDate) {
    query.whereDateBetween(startDate, endDate);
  }

  if (filters.status !== "Any Status") {
    query.whereStatus(filters.status as never);
  }

  if (filters.channel.trim()) {
    query.whereChannel(filters.channel.trim() as never);
  }

  if (filters.reference.trim()) {
    query.whereReference(filters.reference.trim());
  }

  if (filters.id.trim()) {
    query.where("id", filters.id.trim());
  }

  if (filters.msisdn.trim()) {
    query.whereSender(sanitizeMsisdn(filters.msisdn.trim()));
  }

  return query;
}

function applyDisbursementQueryFilters(
  query: PayoutQuery,
  filters: WalletViewFilters,
  dateRange: QueryDateRange,
) {
  const startDate = toQueryStart(dateRange.startDate);
  const endDate = toQueryEnd(dateRange.endDate);

  if (startDate || endDate) {
    query.whereDateBetween(startDate, endDate);
  }

  if (filters.status !== "Any Status") {
    query.whereStatus(filters.status as never);
  }

  if (filters.channel.trim() && filters.channel.trim() !== "Any Channel") {
    query.whereChannel(filters.channel.trim() as never);
  }

  if (filters.reference.trim()) {
    query.whereReference(filters.reference.trim());
  }

  if (filters.id.trim()) {
    query.where("id", filters.id.trim());
  }

  if (filters.msisdn.trim()) {
    query.whereRecipient(sanitizeMsisdn(filters.msisdn.trim()));
  }

  return query;
}

export function buildCollectionActivityQuery(
  walletId: string,
  filters: WalletViewFilters,
) {
  return applyCollectionQueryFilters(
    CollectionQuery.create()
      .whereWalletId(walletId)
      .paginate(filters.page, filters.pageSize)
      .orderByDesc("createdAt"),
    filters,
    {
      endDate: filters.endDate,
      startDate: filters.startDate,
    },
  );
}

export function buildDisbursementActivityQuery(
  walletId: string,
  filters: WalletViewFilters,
) {
  return applyDisbursementQueryFilters(
    PayoutQuery.create()
      .whereWalletId(walletId)
      .paginate(filters.page, filters.pageSize)
      .orderByDesc("createdAt"),
    filters,
    {
      endDate: filters.endDate,
      startDate: filters.startDate,
    },
  );
}

export function buildCollectionHistoryDownloadQuery(
  walletId: string,
  filters: WalletViewFilters,
  dateRange: QueryDateRange,
) {
  return applyCollectionQueryFilters(
    CollectionQuery.create()
      .whereWalletId(walletId)
      .paginate(1, WALLET_HISTORY_DOWNLOAD_LIMIT)
      .orderByDesc("createdAt"),
    filters,
    dateRange,
  );
}

export function buildDisbursementHistoryDownloadQuery(
  walletId: string,
  filters: WalletViewFilters,
  dateRange: QueryDateRange,
) {
  return applyDisbursementQueryFilters(
    PayoutQuery.create()
      .whereWalletId(walletId)
      .paginate(1, WALLET_HISTORY_DOWNLOAD_LIMIT)
      .orderByDesc("createdAt"),
    filters,
    dateRange,
  );
}

function mapCollectionStatusCategory(
  collection: Collection,
): WalletStatusCategory {
  const status = collection.status.trim().toLowerCase();

  if (
    status.includes("success") ||
    status.includes("accepted") ||
    status.includes("paid")
  ) {
    return "success";
  }

  if (
    status.includes("pending") ||
    status.includes("processing") ||
    status.includes("initiated")
  ) {
    return "pending";
  }

  return "failed";
}

function mapDisbursementStatusCategory(payout: Payout): WalletStatusCategory {
  const status = payout.statusCodeText.trim().toLowerCase();

  if (
    status.includes("success") ||
    status.includes("accepted") ||
    status.includes("paid")
  ) {
    return "success";
  }

  if (status.includes("pending") || status.includes("pending_ack")) {
    return "pending";
  }

  return "failed";
}

export function toCollectionActivityRow(
  collection: Collection,
): CollectionWalletActivityRow {
  return {
    account: collection.msisdn ?? null,
    amount: collection.amount.numericValue,
    channel: collection.channel ?? null,
    channelReference: collection.partnerReference ?? null,
    currency: collection.currencyCode,
    id: collection.id,
    kind: "collection",
    narration: collection.narration,
    paymentReference: collection.reference ?? null,
    status: collection.status,
    statusCategory: mapCollectionStatusCategory(collection),
    systemDate: collection.createdAt.toISOString(),
    transactionDate: collection.transactionDate.toISOString(),
  };
}

export function toDisbursementActivityRow(
  payout: Payout,
): DisbursementWalletActivityRow {
  return {
    account: payout.msisdn ?? null,
    amount: payout.amount.numericValue,
    channel: payout.serviceCode ?? null,
    channelReference: payout.beepTransactionId ?? null,
    currency: payout.currencyCode,
    id: payout.id,
    kind: "disbursement",
    narration: payout.narration,
    paymentReference: payout.transactionRef ?? null,
    recipientName: payout.recipientNames ?? null,
    status: payout.statusCodeText,
    statusCategory: mapDisbursementStatusCategory(payout),
    systemDate: payout.createdAt.toISOString(),
    transactionDate: payout.transactionDate.toISOString(),
  };
}
