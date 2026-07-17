import { endOfDayInTimezone, startOfDayInTimezone } from "@temboplus/frontend-core";
import {
  type COLLECTION_CHANNEL,
  type COLLECTION_STATUS,
  type Collection,
  type CollectionFilters,
  CollectionQuery,
  type PaginationDTO,
} from "@temboplus/tembo-dashboard";

import { combineDateTimeInTimezone, parseDateInput } from "@/shared/lib/date/date";

export const COLLECTION_HISTORY_DOWNLOAD_LIMIT = 50_000;

export enum CollectionHistoryDateFilterMode {
  After = "After",
  Before = "Before",
  Between = "Between",
  On = "On",
}

export type CollectionHistoryFilters = {
  channel: COLLECTION_CHANNEL | null;
  dateFilterMode: CollectionHistoryDateFilterMode;
  endDate: string | null;
  /** "HH:MM" wall-clock end time when `includeTime` is on; otherwise ignored. */
  endTime: string | null;
  id: string;
  /** Multi-value chip-style filter for the SDK's `id:in` filter. */
  idIn: string[];
  /** When true, `startTime`/`endTime` narrow the date bounds to specific wall-clock minutes. */
  includeTime: boolean;
  limit: number;
  maxAmount: string;
  minAmount: string;
  msisdn: string;
  page: number;
  partnerReference: string;
  reference: string;
  /** Multi-value chip-style filter for the SDK's `reference:in` filter. */
  referenceIn: string[];
  search: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
  startDate: string | null;
  /** "HH:MM" wall-clock start time when `includeTime` is on; otherwise ignored. */
  startTime: string | null;
  status: COLLECTION_STATUS | null;
  /** Scope to a single wallet (wallet.id); null = all wallets. */
  walletId: string | null;
};

export type CollectionHistoryRow = {
  accountNo: string;
  amount: number;
  channel: COLLECTION_CHANNEL;
  completedAt: string | null;
  createdAt: string;
  currencyCode: string;
  id: string;
  kind: "collection";
  msisdn: string;
  narration: string;
  notes: string | null;
  partnerReference: string | null;
  payerName: string | null;
  postedAmount: number | null;
  reference: string;
  requestId: string | null;
  serviceFee: number | null;
  serviceFeeTransactionId: string | null;
  status: COLLECTION_STATUS;
  statusCategory: "success" | "pending" | "failed";
  statusMessage: string;
  transactionDate: string;
  transactionId: string | null;
  updatedAt: string;
  walletId: string;
};

export type CollectionHistoryResult = {
  limit: number;
  matchingCount: number;
  page: number;
  rows: CollectionHistoryRow[];
  totalPages: number;
};

export type CollectionHistoryDateRange = {
  endDate: string | null;
  endTime?: string | null;
  includeTime?: boolean;
  startDate: string | null;
  startTime?: string | null;
};

export const INITIAL_COLLECTION_HISTORY_FILTERS: CollectionHistoryFilters = {
  channel: null,
  dateFilterMode: CollectionHistoryDateFilterMode.Between,
  endDate: null,
  endTime: null,
  id: "",
  idIn: [],
  includeTime: false,
  limit: 12,
  maxAmount: "",
  minAmount: "",
  msisdn: "",
  page: 1,
  partnerReference: "",
  reference: "",
  referenceIn: [],
  search: "",
  sortBy: "createdAt",
  sortOrder: "desc",
  startDate: null,
  startTime: null,
  status: null,
  walletId: null,
};

function trimToUndefined(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

function parseAmountFilter(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    return undefined;
  }

  const amount = Number(trimmed);
  return Number.isFinite(amount) && amount >= 0 ? amount : undefined;
}

function toQueryStart(
  value: string | null,
  time: string | null | undefined,
  includeTime: boolean,
  timezone: string,
) {
  const parsed = parseDateInput(value);
  if (!parsed) return undefined;
  if (includeTime && time) {
    return combineDateTimeInTimezone(parsed, time, timezone).toISOString();
  }
  return startOfDayInTimezone(parsed, timezone).toISOString();
}

function toQueryEnd(
  value: string | null,
  time: string | null | undefined,
  includeTime: boolean,
  timezone: string,
) {
  const parsed = parseDateInput(value);
  if (!parsed) return undefined;
  if (includeTime && time) {
    return combineDateTimeInTimezone(parsed, time, timezone).toISOString();
  }
  return endOfDayInTimezone(parsed, timezone).toISOString();
}

function arrayToUndefined(values: string[] | undefined): string[] | undefined {
  if (!values || values.length === 0) return undefined;
  return values;
}

function toCollectionFilters(
  walletId: string | undefined,
  filters: CollectionHistoryFilters,
  timezone: string,
  dateRange: CollectionHistoryDateRange = filters,
): CollectionFilters {
  const idIn = arrayToUndefined(filters.idIn);
  const referenceIn = arrayToUndefined(filters.referenceIn);
  const includeTime = dateRange.includeTime ?? filters.includeTime;
  const startTime = dateRange.startTime ?? filters.startTime;
  const endTime = dateRange.endTime ?? filters.endTime;

  return {
    channel: filters.channel ?? undefined,
    endDate: toQueryEnd(dateRange.endDate, endTime, includeTime, timezone),
    // When chips are present, the SDK's `*In` form wins and the scalar is
    // dropped to keep the wire query unambiguous.
    id: idIn ? undefined : trimToUndefined(filters.id),
    idIn,
    limit: filters.limit,
    maxAmount: parseAmountFilter(filters.maxAmount),
    minAmount: parseAmountFilter(filters.minAmount),
    msisdn: trimToUndefined(filters.msisdn),
    page: filters.page,
    partnerReference: trimToUndefined(filters.partnerReference),
    reference: referenceIn ? undefined : trimToUndefined(filters.reference),
    referenceIn,
    search: trimToUndefined(filters.search),
    sortBy: filters.sortBy,
    sortOrder: filters.sortOrder,
    startDate: toQueryStart(dateRange.startDate, startTime, includeTime, timezone),
    status: filters.status ?? undefined,
    walletId,
  };
}

export function buildCollectionHistoryQuery(
  walletId: string | undefined,
  filters: CollectionHistoryFilters,
  timezone: string,
) {
  return CollectionQuery.fromFilters(toCollectionFilters(walletId, filters, timezone));
}

export function buildCollectionHistoryDownloadQuery(
  walletId: string | undefined,
  filters: CollectionHistoryFilters,
  dateRange: CollectionHistoryDateRange,
  timezone: string,
) {
  return CollectionQuery.fromFilters({
    ...toCollectionFilters(walletId, filters, timezone, dateRange),
    limit: COLLECTION_HISTORY_DOWNLOAD_LIMIT,
    page: 1,
  });
}

export function createEmptyCollectionHistoryResult(
  filters: CollectionHistoryFilters,
): CollectionHistoryResult {
  return {
    limit: filters.limit,
    matchingCount: 0,
    page: filters.page,
    rows: [],
    totalPages: 0,
  };
}

export function toCollectionHistoryRow(collection: Collection): CollectionHistoryRow {
  return {
    accountNo: collection.accountNo,
    amount: collection.amount.numericValue,
    channel: collection.channel,
    completedAt: collection.completedAt?.toISOString() ?? null,
    createdAt: collection.createdAt.toISOString(),
    currencyCode: collection.currencyCode,
    id: collection.id,
    kind: "collection",
    msisdn: collection.msisdn,
    narration: collection.narration,
    notes: collection.notes ?? null,
    partnerReference: collection.partnerReference ?? null,
    postedAmount: collection.postedAmount?.numericValue ?? null,
    reference: collection.reference,
    requestId: collection.requestId ?? null,
    serviceFee: collection.serviceFee?.numericValue ?? null,
    serviceFeeTransactionId: collection.serviceFeeTransactionId ?? null,
    status: collection.status,
    statusCategory: collection.getStatusInfo().category,
    statusMessage: collection.statusMessage,
    transactionDate: collection.transactionDate.toISOString(),
    transactionId: collection.transactionId ?? null,
    updatedAt: collection.updatedAt.toISOString(),
    walletId: collection.walletId,
    payerName: collection.payerName ?? null,
  };
}

export function toCollectionHistoryResult(data: {
  collections: Collection[];
  pagination: PaginationDTO;
}): CollectionHistoryResult {
  return {
    limit: data.pagination.limit,
    matchingCount: data.pagination.total,
    page: data.pagination.page,
    rows: data.collections.map(toCollectionHistoryRow),
    totalPages: data.pagination.totalPages,
  };
}

export function getCollectionHistoryActiveFilterCount(filters: CollectionHistoryFilters) {
  let count = 0;

  if (filters.channel) count += 1;
  if (filters.status) count += 1;
  if (filters.id.trim() || filters.idIn.length) count += 1;
  if (filters.msisdn.trim()) count += 1;
  if (filters.reference.trim() || filters.referenceIn.length) count += 1;
  if (filters.partnerReference.trim()) count += 1;
  if (filters.search.trim()) count += 1;
  if (filters.minAmount.trim() || filters.maxAmount.trim()) count += 1;
  if (filters.startDate || filters.endDate) count += 1;
  if (filters.walletId) count += 1;

  return count;
}
