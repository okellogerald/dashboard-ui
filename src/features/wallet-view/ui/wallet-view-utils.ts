import {
  BANK_PAYOUT_CHANNEL,
  COLLECTION_CHANNEL,
  COLLECTION_STATUS,
  MOBILE_PAYOUT_CHANNEL,
  PAYOUT_STATUS,
} from "@/lib/tembo-dashboard";
import type { Wallet } from "@/lib/tembo-dashboard";
import { getWalletKind } from "@/features/wallet-view/presenters";
import type { WalletViewFilters } from "@/features/wallet-view/types";

export function getActiveFilterCount(filters: WalletViewFilters) {
  let count = 0;

  if (filters.channel.trim()) {
    count += 1;
  }

  if (filters.status !== "Any Status") {
    count += 1;
  }

  if (filters.id.trim()) {
    count += 1;
  }

  if (filters.msisdn.trim()) {
    count += 1;
  }

  if (filters.reference.trim()) {
    count += 1;
  }

  if (filters.startDate) {
    count += 1;
  }

  if (filters.endDate) {
    count += 1;
  }

  return count;
}

export function getStatusOptions(wallet: Wallet | null) {
  const walletKind = wallet ? getWalletKind(wallet) : null;
  const statuses = walletKind === "collection"
    ? COLLECTION_STATUS
    : walletKind === "disbursement"
      ? PAYOUT_STATUS
      : { ...COLLECTION_STATUS, ...PAYOUT_STATUS };

  return Array.from(
    new Set(
      Object.values(statuses).filter(
        (value): value is string =>
          typeof value === "string" && value.trim().length > 0,
      ),
    ),
  );
}

export function getChannelOptions(wallet: Wallet | null) {
  const walletKind = wallet ? getWalletKind(wallet) : null;

  if (walletKind === "collection") {
    return Object.values(COLLECTION_CHANNEL);
  }

  if (walletKind === "disbursement") {
    return [
      ...Object.values(MOBILE_PAYOUT_CHANNEL),
      BANK_PAYOUT_CHANNEL.BANK,
    ];
  }

  return [
    ...Object.values(COLLECTION_CHANNEL),
    ...Object.values(MOBILE_PAYOUT_CHANNEL),
    BANK_PAYOUT_CHANNEL.BANK,
  ];
}

export function sanitizeWalletFilters(
  filters: WalletViewFilters,
  wallet: Wallet | null,
): WalletViewFilters {
  const allowedChannels = getChannelOptions(wallet).map((channel) => String(channel));
  const allowedStatuses = getStatusOptions(wallet).map((status) => String(status));
  const nextChannel =
    filters.channel.trim() && allowedChannels.includes(filters.channel)
      ? filters.channel
      : "";
  const nextStatus =
    filters.status === "Any Status" || allowedStatuses.includes(filters.status)
      ? filters.status
      : "Any Status";

  if (nextChannel === filters.channel && nextStatus === filters.status) {
    return filters;
  }

  return {
    ...filters,
    channel: nextChannel,
    page: 1,
    status: nextStatus,
  };
}

export function getVisiblePageNumbers(currentPage: number, totalPages: number) {
  if (totalPages <= 0) {
    return [];
  }

  const maxButtons = 5;
  const halfWindow = Math.floor(maxButtons / 2);
  let start = Math.max(1, currentPage - halfWindow);
  const end = Math.min(totalPages, start + maxButtons - 1);

  if (end - start + 1 < maxButtons) {
    start = Math.max(1, end - maxButtons + 1);
  }

  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}
