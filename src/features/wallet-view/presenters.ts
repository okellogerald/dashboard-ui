import { endOfDay, startOfDay } from "date-fns";

import {
  COLLECTION_STATUS,
  CollectionQuery,
  PAYOUT_STATUS,
  PayoutQuery,
} from "@/lib/tembo-dashboard";
import type {
  Collection,
  Payout,
  Wallet,
} from "@/lib/tembo-dashboard";
import { parseDateInput } from "@/lib/date";
import type {
  WalletActivityResult,
  WalletActivityRow,
  WalletKind,
  WalletViewFilters,
  WalletViewModel,
} from "@/features/wallet-view/types";

const COUNTRY_NAMES: Record<string, string> = {
  KE: "Kenya",
  TZ: "Tanzania",
  UG: "Uganda",
};

const COUNTRY_FLAGS: Record<string, string> = {
  KE: "🇰🇪",
  TZ: "🇹🇿",
  UG: "🇺🇬",
};

const COLLECTION_FAILED_STATUSES = [
  COLLECTION_STATUS.GENERIC_FAILURE,
  COLLECTION_STATUS.PAYMENT_REJECTED,
  COLLECTION_STATUS.PROVIDER_FAILED,
] as const;

const DISBURSEMENT_FAILED_STATUSES = [
  PAYOUT_STATUS.GENERIC_FAILURE,
  PAYOUT_STATUS.PAYMENT_REJECTED,
  PAYOUT_STATUS.AMOUNT_EXCEED_MAXIMUM,
  PAYOUT_STATUS.INVALID_SERVICE,
  PAYOUT_STATUS.INSUFFICIENT_BALANCE,
  PAYOUT_STATUS.THIRDPARTY_FAILED,
  PAYOUT_STATUS.WALLET_DEBITED,
  PAYOUT_STATUS.REVERSED,
  PAYOUT_STATUS.PROVIDER_FAILED,
] as const;

export const INITIAL_WALLET_VIEW_FILTERS: WalletViewFilters = {
  direction: "all",
  endDate: null,
  page: 1,
  pageSize: 10,
  search: "",
  startDate: null,
  status: "all",
};

function formatAccountMask(accountNo: string) {
  const visible = accountNo.slice(-4);
  return `••••${visible || accountNo}`;
}

function resolveCountryName(countryCode: string) {
  return COUNTRY_NAMES[countryCode] ?? countryCode;
}

function resolveCountryFlag(countryCode: string) {
  return COUNTRY_FLAGS[countryCode] ?? "🌍";
}

function toQueryStart(value: string | null) {
  const parsed = parseDateInput(value);
  return parsed ? startOfDay(parsed).toISOString() : undefined;
}

function toQueryEnd(value: string | null) {
  const parsed = parseDateInput(value);
  return parsed ? endOfDay(parsed).toISOString() : undefined;
}

export function getWalletKind(wallet: Wallet): WalletKind {
  return wallet.isCollectionWallet() ? "collection" : "disbursement";
}

export function toWalletViewModel(wallet: Wallet): WalletViewModel {
  return {
    accountMask: formatAccountMask(wallet.accountNo),
    country: resolveCountryName(wallet.countryCode),
    flag: resolveCountryFlag(wallet.countryCode),
    kind: getWalletKind(wallet),
    wallet,
  };
}

export function buildCollectionActivityQuery(
  wallet: Wallet,
  filters: WalletViewFilters,
) {
  const query = CollectionQuery.create()
    .paginate(filters.page, filters.pageSize)
    .whereAccount(wallet.accountNo)
    .orderByDesc("createdAt");

  const startDate = toQueryStart(filters.startDate);
  const endDate = toQueryEnd(filters.endDate);

  if (startDate || endDate) {
    query.whereDateBetween(startDate, endDate);
  }

  if (filters.search.trim()) {
    query.whereSearch(filters.search.trim());
  }

  switch (filters.status) {
    case "completed":
      query.whereStatus(COLLECTION_STATUS.PAYMENT_ACCEPTED);
      break;
    case "pending":
      query.whereStatus(COLLECTION_STATUS.PENDING_ACK);
      break;
    case "failed":
      query.whereIn("status", [...COLLECTION_FAILED_STATUSES]);
      break;
    default:
      break;
  }

  return query;
}

export function buildDisbursementActivityQuery(
  wallet: Wallet,
  filters: WalletViewFilters,
) {
  const query = PayoutQuery.create()
    .paginate(filters.page, filters.pageSize)
    .where("walletId", wallet.accountNo)
    .orderByDesc("createdAt");

  const startDate = toQueryStart(filters.startDate);
  const endDate = toQueryEnd(filters.endDate);

  if (startDate || endDate) {
    query.whereDateBetween(startDate, endDate);
  }

  if (filters.search.trim()) {
    query.whereSearch(filters.search.trim());
  }

  switch (filters.status) {
    case "completed":
      query.whereStatus(PAYOUT_STATUS.PAYMENT_ACCEPTED);
      break;
    case "pending":
      query.whereIn("statusCodeText", [
        PAYOUT_STATUS.PENDING,
        PAYOUT_STATUS.PENDING_ACK,
      ]);
      break;
    case "failed":
      query.whereIn("statusCodeText", [...DISBURSEMENT_FAILED_STATUSES]);
      break;
    default:
      break;
  }

  return query;
}

function mapCollectionStatus(collection: Collection): WalletActivityRow["status"] {
  if (collection.isSuccessful()) {
    return "completed";
  }

  if (collection.isPending()) {
    return "pending";
  }

  return "failed";
}

function mapDisbursementStatus(payout: Payout): WalletActivityRow["status"] {
  if (payout.isSuccessful()) {
    return "completed";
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
    channel: collection.getProviderName(),
    counterparty: collection.msisdn,
    currency: collection.currencyCode,
    description: collection.narration,
    direction: "credit",
    id: collection.id,
    phoneNumber: collection.msisdn,
    reference: collection.reference,
    status: mapCollectionStatus(collection),
    timestamp: collection.transactionDate.toISOString(),
  };
}

export function toDisbursementActivityRow(payout: Payout): WalletActivityRow {
  return {
    amount: payout.amount.numericValue,
    channel: payout.getProviderName(),
    counterparty: payout.recipientNames || payout.getAccountNumber(),
    currency: payout.currencyCode,
    description: payout.narration,
    direction: "debit",
    id: payout.id,
    phoneNumber: payout.getAccountNumber(),
    reference: payout.transactionRef,
    status: mapDisbursementStatus(payout),
    timestamp: payout.transactionDate.toISOString(),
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
