"use client";

import * as React from "react";

import { WalletQueries } from "@/domains/wallet/queries";
import { statementDefaultRange, toDateInputValue } from "@/shared/lib/date";
import type { WalletStatementRange } from "@/domains/wallet/types";
import type { Wallet } from "@temboplus/tembo-dashboard";

function getDefaultRange(): WalletStatementRange {
  const range = statementDefaultRange();
  return {
    endDate: toDateInputValue(range.end),
    startDate: toDateInputValue(range.start),
  };
}

export function useWalletStatement(wallet: Wallet) {
  const [range, setRange] = React.useState<WalletStatementRange>(getDefaultRange);

  const statementQuery = WalletQueries.useFetchWalletStatement(
    wallet.accountNo,
    range,
  );

  async function refreshStatement() {
    await statementQuery.refetch();
  }

  function setStartDate(startDate: string) {
    setRange((current) => ({ ...current, startDate }));
  }

  function setEndDate(endDate: string) {
    setRange((current) => ({ ...current, endDate }));
  }

  return {
    entries: statementQuery.data ?? [],
    isFetchingStatement: statementQuery.isFetching,
    range,
    refreshStatement,
    setEndDate,
    setStartDate,
    statementError: statementQuery.error,
  };
}
