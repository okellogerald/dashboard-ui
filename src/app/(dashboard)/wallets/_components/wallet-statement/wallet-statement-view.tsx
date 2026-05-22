"use client";

import { Flow, useFlow } from "@/flows";
import { WalletStatementTable } from "@/app/(dashboard)/wallets/_components/wallet-statement/wallet-statement-table";
import { useWalletStatement } from "@/app/(dashboard)/wallets/_components/wallet-statement/use-wallet-statement";
import type { WalletHistoryView } from "@/app/(dashboard)/wallets/_components/wallet-history-view";
import type { Wallet } from "@temboplus/tembo-dashboard";

type WalletStatementViewProps = {
  onViewChange: (view: WalletHistoryView) => void;
  view: WalletHistoryView;
  wallet: Wallet;
};

export function WalletStatementView({
  onViewChange,
  view,
  wallet,
}: WalletStatementViewProps) {
  const { startFlow } = useFlow();
  const {
    entries,
    isFetchingStatement,
    limit,
    page,
    range,
    refreshStatement,
    setEndDate,
    setLimit,
    setPage,
    setStartDate,
    statementError,
    totalCount,
    totalPages,
  } = useWalletStatement(wallet);

  return (
    <WalletStatementTable
      entries={entries}
      isFetchingStatement={isFetchingStatement}
      limit={limit}
      onDownloadStatement={() => {
        startFlow(Flow.DownloadStatement, {
          defaultRange: range,
          wallet,
        });
      }}
      onEndDateChange={setEndDate}
      onLimitChange={setLimit}
      onPageChange={setPage}
      onRefresh={() => {
        void refreshStatement();
      }}
      onRetry={() => {
        void refreshStatement();
      }}
      onStartDateChange={setStartDate}
      onViewChange={onViewChange}
      page={page}
      range={range}
      statementError={statementError}
      totalCount={totalCount}
      totalPages={totalPages}
      view={view}
      walletCurrency={wallet.currency}
    />
  );
}
