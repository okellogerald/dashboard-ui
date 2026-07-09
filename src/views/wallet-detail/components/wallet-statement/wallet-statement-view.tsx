"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import { useDownloadStatement } from "@/flows/download-statement";
import { useWalletStatement } from "../../hooks/use-wallet-statement";
import type { WalletHistoryView } from "../../types";
import { WalletStatementTable } from "./wallet-statement-table";

type WalletStatementViewProps = {
  onViewChange: (view: WalletHistoryView) => void;
  view: WalletHistoryView;
  wallet: Wallet;
};

export function WalletStatementView({ onViewChange, view, wallet }: WalletStatementViewProps) {
  const downloadStatement = useDownloadStatement();
  const {
    entries,
    isFetchingStatement,
    isRangeValid,
    limit,
    page,
    range,
    rangeError,
    refreshStatement,
    setLimit,
    setPage,
    setRange,
    statementError,
    totalCount,
    totalPages,
  } = useWalletStatement(wallet);

  return (
    <WalletStatementTable
      entries={entries}
      isDownloadDisabled={!isRangeValid}
      isFetchingStatement={isFetchingStatement}
      limit={limit}
      onDownloadStatement={() => {
        void downloadStatement.start({
          defaultRange: range,
          wallet,
        });
      }}
      onLimitChange={setLimit}
      onPageChange={setPage}
      onRangeChange={setRange}
      onRefresh={() => {
        void refreshStatement();
      }}
      onRetry={() => {
        void refreshStatement();
      }}
      onViewChange={onViewChange}
      page={page}
      range={range}
      rangeError={rangeError}
      statementError={statementError}
      totalCount={totalCount}
      totalPages={totalPages}
      view={view}
      walletCurrency={wallet.currency}
    />
  );
}
