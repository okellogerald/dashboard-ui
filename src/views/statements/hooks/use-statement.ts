"use client";

import type { StatementEntry, Wallet } from "@temboplus/tembo-dashboard";
import { parseISO } from "date-fns";
import * as React from "react";
import { WalletQueries } from "@/domains/wallet/queries";
import type { WalletStatementRange } from "@/domains/wallet/types";
import { inclusiveDayCount, statementDefaultRange, toDateInputValue } from "@/shared/lib/date/date";
import { UserPreferences } from "@/shared/lib/user-preferences";

const DEFAULT_PAGE_SIZE = 12;
const MAX_RANGE_DAYS = 31;

function getDefaultRange(): WalletStatementRange {
  const range = statementDefaultRange();
  return {
    endDate: toDateInputValue(range.end),
    startDate: toDateInputValue(range.start),
  };
}

function validateRange(range: WalletStatementRange): string | null {
  if (!range.startDate || !range.endDate) {
    return null;
  }

  const start = parseISO(range.startDate);
  const end = parseISO(range.endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return "Choose a valid start and end date.";
  }

  if (start.getTime() > end.getTime()) {
    return "Start date cannot be after end date.";
  }

  if (inclusiveDayCount(start, end) > MAX_RANGE_DAYS) {
    return "Date range cannot exceed 1 month.";
  }

  return null;
}

export function useStatement(wallet: Wallet | null) {
  const [range, setRangeState] = React.useState<WalletStatementRange>(getDefaultRange);
  const [page, setPageState] = React.useState(1);
  const [limit, setLimitState] = React.useState(DEFAULT_PAGE_SIZE);
  const accountNo = wallet?.accountNo ?? null;

  // Hydrate range from localStorage when the selected wallet changes.
  React.useEffect(() => {
    if (!accountNo) {
      return;
    }
    const stored = UserPreferences.getWalletStatementRange(accountNo);
    if (stored) {
      setRangeState(stored);
    }
  }, [accountNo]);

  const rangeError = React.useMemo(() => validateRange(range), [range]);
  const isRangeComplete = Boolean(range.startDate && range.endDate);
  const isRangeValid = isRangeComplete && rangeError === null;

  const statementQuery = WalletQueries.useFetchWalletStatement(accountNo, range, {
    enabled: isRangeValid && Boolean(accountNo),
  });

  const allEntries: StatementEntry[] = statementQuery.data ?? [];
  const totalCount = allEntries.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const pageEntries = React.useMemo(() => {
    const start = (safePage - 1) * limit;
    return allEntries.slice(start, start + limit);
  }, [allEntries, safePage, limit]);

  async function refreshStatement() {
    await statementQuery.refetch();
  }

  function setPage(next: number) {
    setPageState(Math.min(Math.max(1, next), totalPages));
  }

  function setLimit(next: number) {
    setLimitState(next);
    setPageState(1);
  }

  function setRange(next: WalletStatementRange) {
    setRangeState(next);
    setPageState(1);

    // Only persist complete, valid ranges so a half-picked or out-of-range
    // selection doesn't overwrite the user's last good choice.
    if (accountNo && next.startDate && next.endDate && !validateRange(next)) {
      UserPreferences.setWalletStatementRange(accountNo, next);
    }
  }

  return {
    entries: pageEntries,
    isFetchingStatement: statementQuery.isFetching,
    isRangeValid,
    limit,
    page: safePage,
    range,
    rangeError,
    refreshStatement,
    setLimit,
    setPage,
    setRange,
    statementError: statementQuery.error,
    totalCount,
    totalPages,
  };
}
