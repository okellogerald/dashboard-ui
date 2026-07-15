"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";

import { WalletQueries } from "@/domains/wallet/queries";

/**
 * Resolves a wallet from the vendor's wallet list by its account number.
 * Returns `null` while the list is loading or when no wallet matches.
 */
export function useWalletByAccountNo(accountNo: string | null | undefined): Wallet | null {
  const walletsQuery = WalletQueries.useFetchAllWallets();

  return React.useMemo(() => {
    if (!accountNo) {
      return null;
    }

    return walletsQuery.data?.find((wallet) => wallet.accountNo === accountNo) ?? null;
  }, [walletsQuery.data, accountNo]);
}
