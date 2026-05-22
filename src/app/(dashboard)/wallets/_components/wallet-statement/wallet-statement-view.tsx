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
        startFlow(Flow.DownloadStatement, {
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
