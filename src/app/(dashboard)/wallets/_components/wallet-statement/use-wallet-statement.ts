"use client";

import * as React from "react";

import { WalletQueries } from "@/domains/wallet/queries";
import { statementDefaultRange, toDateInputValue } from "@/shared/lib/date";
import type { WalletStatementRange } from "@/domains/wallet/types";
import type { StatementEntry, Wallet } from "@temboplus/tembo-dashboard";

const DEFAULT_PAGE_SIZE = 10;

function getDefaultRange(): WalletStatementRange {
  const range = statementDefaultRange();
  return {
    endDate: toDateInputValue(range.end),
    startDate: toDateInputValue(range.start),
  };
}

export function useWalletStatement(wallet: Wallet) {
  const [range, setRange] = React.useState<WalletStatementRange>(getDefaultRange);
  const [page, setPageState] = React.useState(1);
  const [limit, setLimitState] = React.useState(DEFAULT_PAGE_SIZE);

  const statementQuery = WalletQueries.useFetchWalletStatement(
    wallet.accountNo,
    range,
  );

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

  function setStartDate(startDate: string) {
    setRange((current) => ({ ...current, startDate }));
    setPageState(1);
  }

  function setEndDate(endDate: string) {
    setRange((current) => ({ ...current, endDate }));
    setPageState(1);
  }

  return {
    entries: pageEntries,
    isFetchingStatement: statementQuery.isFetching,
    limit,
    page: safePage,
    range,
    refreshStatement,
    setEndDate,
    setLimit,
    setPage,
    setStartDate,
    statementError: statementQuery.error,
    totalCount,
    totalPages,
  };
}
