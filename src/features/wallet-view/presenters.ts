import { endOfDay, startOfDay } from "date-fns";

import { CollectionQuery, PayoutQuery } from "@/lib/tembo-dashboard";
import type { Collection, Payout, Wallet } from "@/lib/tembo-dashboard";
import { parseDateInput } from "@/lib/date";
import { Country } from "@/lib/frontend-core";
import type {
  WalletActivityResult,
  WalletActivityRow,
  WalletKind,
  WalletViewFilters,
  WalletViewModel,
} from "@/features/wallet-view/types";

export const WALLET_TABLE_SIZE_OPTIONS = [10, 20, 30, 50, 80, 100] as const;
export const WALLET_HISTORY_DOWNLOAD_LIMIT = 10_000;

export const INITIAL_WALLET_VIEW_FILTERS: WalletViewFilters = {
  channel: "",
  direction: "all",
  endDate: null,
  id: "",
  msisdn: "",
  page: 1,
  pageSize: WALLET_TABLE_SIZE_OPTIONS[1],
  reference: "",
  startDate: null,
  status: "Any Status",
};

type QueryDateRange = {
  endDate: string | null;
  startDate: string | null;
};

function resolveCountryName(countryCode: string) {
  let result: string | undefined;

  try {
    result = Country.from(countryCode)?.name;
  } catch (error) {
    console.log(error);
  }

  return result ?? countryCode;
}

function resolveCountryFlag(countryCode: string) {
  let result: string | undefined;

  try {
    result = Country.from(countryCode)?.flagEmoji;
  } catch (error) {
    console.log(error);
  }

  return result ?? "🌍";
}

function formatWalletTypeLabel(value: string) {
  return value
    .split(/[_\s-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function formatWalletKindLabel(kind: WalletKind) {
  return kind === "collection" ? "Collection" : "Disbursement";
}

function normalizeWalletType(value: string) {
  return value
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .toUpperCase();
}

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

export function resolveWalletKind(wallet: Wallet): WalletKind | null {
  const normalizedType = normalizeWalletType(wallet.type);
  const accountNo = wallet.accountNo.trim();

  // Temporary patch: the API currently returns vendor-oriented wallet types for
  // some wallets. Remove this prefix-based inference once the API restores the
  // legacy collection/disbursement type values.
  if (accountNo.startsWith("8")) {
    return "disbursement";
  }

  if (accountNo.startsWith("9") && normalizedType === "VENDOR COLLECTION") {
    return "collection";
  }

  if (accountNo.startsWith("9") && normalizedType === "VENDOR") {
    return "disbursement";
  }

  if (normalizedType.includes("COLLECTION")) {
    return "collection";
  }

  if (normalizedType.includes("DISBURSEMENT")) {
    return "disbursement";
  }

  return null;
}

export function getWalletKind(wallet: Wallet): WalletKind {
  return resolveWalletKind(wallet) ?? "disbursement";
}

function resolveWalletTypeLabel(wallet: Wallet) {
  const kind = resolveWalletKind(wallet);

  return kind ? formatWalletKindLabel(kind) : formatWalletTypeLabel(wallet.type);
}

export function toWalletViewModel(wallet: Wallet): WalletViewModel {
  return {
    country: resolveCountryName(wallet.countryCode),
    flag: resolveCountryFlag(wallet.countryCode),
    kind: getWalletKind(wallet),
    typeLabel: resolveWalletTypeLabel(wallet),
    wallet,
  };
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

  if (filters.channel.trim() !== "Any Channel") {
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

export function buildCollectionActivityQuery(walletId: string, filters: WalletViewFilters) {
  return applyCollectionQueryFilters(
    CollectionQuery.create()
      .whereAccount(walletId)
      .paginate(filters.page, filters.pageSize)
      .orderByDesc("createdAt"),
    filters,
    {
      endDate: filters.endDate,
      startDate: filters.startDate,
    },
  );
}

export function buildDisbursementActivityQuery(walletId: string, filters: WalletViewFilters) {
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
      .whereAccount(walletId)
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
): WalletActivityRow["statusCategory"] {
  if (collection.isSuccessful()) {
    return "success";
  }

  if (collection.isPending()) {
    return "pending";
  }

  return "failed";
}

function mapDisbursementStatusCategory(
  payout: Payout,
): WalletActivityRow["statusCategory"] {
  if (payout.isSuccessful()) {
    return "success";
  }

  if (payout.isPending()) {
    return "pending";
  }

  return "failed";
}

export function toCollectionActivityRow(
  collection: Collection,
): WalletActivityRow {
  return {
    amount: collection.amount.numericValue,
    channel: collection.channel,
    currency: collection.currencyCode,
    direction: "credit",
    id: collection.id,
    kind: "collection",
    msisdn: collection.msisdn,
    narration: collection.narration,
    reference: collection.reference,
    status: collection.status,
    statusCategory: mapCollectionStatusCategory(collection),
    systemDate: collection.createdAt.toISOString(),
    transactionDate: collection.transactionDate.toISOString(),
  };
}

export function toDisbursementActivityRow(payout: Payout): WalletActivityRow {
  return {
    amount: payout.amount.numericValue,
    channel: payout.serviceCode,
    currency: payout.currencyCode,
    direction: "debit",
    id: payout.id,
    kind: "disbursement",
    msisdn: payout.msisdn,
    narration: payout.narration,
    reference: payout.transactionRef,
    status: payout.statusCodeText,
    statusCategory: mapDisbursementStatusCategory(payout),
    systemDate: payout.createdAt.toISOString(),
    transactionDate: payout.transactionDate.toISOString(),
  };
}

export function createEmptyWalletActivityResult(
  filters: WalletViewFilters,
): WalletActivityResult {
  return {
    matchingCount: 0,
    page: filters.page,
    pageSize: filters.pageSize,
    rows: [],
    totalPages: 0,
  };
}
