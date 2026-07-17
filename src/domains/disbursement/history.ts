import { endOfDayInTimezone, startOfDayInTimezone } from "@temboplus/frontend-core";
import {
  type PAYOUT_CHANNEL,
  type PAYOUT_STATUS,
  type PaginationDTO,
  type Payout,
  type PayoutFilters,
  PayoutQuery,
} from "@temboplus/tembo-dashboard";

import { combineDateTimeInTimezone, parseDateInput } from "@/shared/lib/date/date";

export const DISBURSEMENT_HISTORY_DOWNLOAD_LIMIT = 50_000;

export enum DisbursementHistoryDateFilterMode {
  After = "After",
  Before = "Before",
  Between = "Between",
  On = "On",
}

export type DisbursementHistoryFilters = {
  channel: PAYOUT_CHANNEL | null;
  dateFilterMode: DisbursementHistoryDateFilterMode;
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
  ref: string;
  /** Multi-value chip-style filter for the SDK's `transactionRef:in` filter. */
  refIn: string[];
  search: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
  startDate: string | null;
  /** "HH:MM" wall-clock start time when `includeTime` is on; otherwise ignored. */
  startTime: string | null;
  status: PAYOUT_STATUS | null;
  /** Scope to a single wallet (wallet.id); null = all wallets. */
  walletId: string | null;
};

export type DisbursementHistoryRow = {
  amount: number;
  beepTransactionId: string | null;
  cbaReferenceNo: string | null;
  countryCode: string;
  createdAt: string;
  currencyCode: string;
  externalId: string | null;
  id: string;
  isReconciled: number | null;
  kind: "disbursement";
  msisdn: string;
  narration: string;
  notes: string | null;
  postedAmount: number | null;
  receiptNumber: string | null;
  recipientNames: string | null;
  requestId: string | null;
  reversedTransactionId: string | null;
  serviceCode: PAYOUT_CHANNEL;
  serviceFee: number | null;
  serviceFeeTransactionId: string | null;
  statusCategory: "success" | "pending" | "failed";
  statusCode: string;
  statusCodeText: PAYOUT_STATUS;
  statusDescription: string;
  swiftCode: string | null;
  transactionDate: string;
  transactionId: string;
  transactionRef: string;
  updatedAt: string | null;
  walletId: string | null;
};

export type DisbursementHistoryResult = {
  limit: number;
  matchingCount: number;
  page: number;
  rows: DisbursementHistoryRow[];
  totalPages: number;
};

export type DisbursementHistoryDateRange = {
  endDate: string | null;
  endTime?: string | null;
  includeTime?: boolean;
  startDate: string | null;
  startTime?: string | null;
};

export const INITIAL_DISBURSEMENT_HISTORY_FILTERS: DisbursementHistoryFilters = {
  channel: null,
  dateFilterMode: DisbursementHistoryDateFilterMode.Between,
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
  ref: "",
  refIn: [],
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

function toPayoutFilters(
  walletId: string | undefined,
  filters: DisbursementHistoryFilters,
  timezone: string,
  dateRange: DisbursementHistoryDateRange = filters,
): PayoutFilters {
  const idIn = arrayToUndefined(filters.idIn);
  const refIn = arrayToUndefined(filters.refIn);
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
    ref: refIn ? undefined : trimToUndefined(filters.ref),
    refIn,
    search: trimToUndefined(filters.search),
    sortBy: filters.sortBy,
    sortOrder: filters.sortOrder,
    startDate: toQueryStart(dateRange.startDate, startTime, includeTime, timezone),
    status: filters.status ?? undefined,
    walletId,
  };
}

export function buildDisbursementHistoryQuery(
  walletId: string | undefined,
  filters: DisbursementHistoryFilters,
  timezone: string,
) {
  return PayoutQuery.fromFilters(toPayoutFilters(walletId, filters, timezone));
}

export function buildDisbursementHistoryDownloadQuery(
  walletId: string | undefined,
  filters: DisbursementHistoryFilters,
  dateRange: DisbursementHistoryDateRange,
  timezone: string,
) {
  return PayoutQuery.fromFilters({
    ...toPayoutFilters(walletId, filters, timezone, dateRange),
    limit: DISBURSEMENT_HISTORY_DOWNLOAD_LIMIT,
    page: 1,
  });
}

export function createEmptyDisbursementHistoryResult(
  filters: DisbursementHistoryFilters,
): DisbursementHistoryResult {
  return {
    limit: filters.limit,
    matchingCount: 0,
    page: filters.page,
    rows: [],
    totalPages: 0,
  };
}

export function toDisbursementHistoryRow(payout: Payout): DisbursementHistoryRow {
  return {
    amount: payout.amount.numericValue,
    beepTransactionId: payout.beepTransactionId ?? null,
    cbaReferenceNo: payout.cbaReferenceNo ?? null,
    countryCode: payout.countryCode,
    createdAt: payout.createdAt.toISOString(),
    currencyCode: payout.currencyCode,
    externalId: payout.externalId ?? null,
    id: payout.id,
    isReconciled: payout.isReconciled ?? null,
    kind: "disbursement",
    msisdn: payout.msisdn,
    narration: payout.narration,
    notes: payout.notes ?? null,
    postedAmount: payout.postedAmount?.numericValue ?? null,
    receiptNumber: payout.receiptNumber ?? null,
    recipientNames: payout.recipientNames ?? null,
    requestId: payout.requestId ?? null,
    reversedTransactionId: payout.reversedTransactionId ?? null,
    serviceCode: payout.serviceCode,
    serviceFee: payout.serviceFee?.numericValue ?? null,
    serviceFeeTransactionId: payout.serviceFeeTransactionId ?? null,
    statusCategory: payout.getStatusInfo().category,
    statusCode: payout.statusCode,
    statusCodeText: payout.statusCodeText,
    statusDescription: payout.statusDescription,
    swiftCode: payout.swiftCode ?? null,
    transactionDate: payout.transactionDate.toISOString(),
    transactionId: payout.transactionId,
    transactionRef: payout.transactionRef,
    updatedAt: payout.updatedAt?.toISOString() ?? null,
    walletId: payout.walletId ?? null,
  };
}

export function toDisbursementHistoryResult(data: {
  pagination: PaginationDTO;
  payouts: Payout[];
}): DisbursementHistoryResult {
  return {
    limit: data.pagination.limit,
    matchingCount: data.pagination.total,
    page: data.pagination.page,
    rows: data.payouts.map(toDisbursementHistoryRow),
    totalPages: data.pagination.totalPages,
  };
}

export function getDisbursementHistoryActiveFilterCount(filters: DisbursementHistoryFilters) {
  let count = 0;

  if (filters.channel) count += 1;
  if (filters.status) count += 1;
  if (filters.id.trim() || filters.idIn.length) count += 1;
  if (filters.msisdn.trim()) count += 1;
  if (filters.ref.trim() || filters.refIn.length) count += 1;
  if (filters.search.trim()) count += 1;
  if (filters.minAmount.trim() || filters.maxAmount.trim()) count += 1;
  if (filters.startDate || filters.endDate) count += 1;
  if (filters.walletId) count += 1;

  return count;
}
