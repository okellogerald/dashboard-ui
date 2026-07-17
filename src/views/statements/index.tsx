"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import { WalletQueries } from "@/domains/wallet/queries";
import { useDownloadStatement } from "@/flows/download-statement";
import { PageTopbar } from "@/shared/components/page-topbar";
import { Card } from "@/shared/components/ui/card";
import { WalletSelect } from "@/shared/components/wallet-select";
import { UserPreferences } from "@/shared/lib/user-preferences";
import { StatementTable } from "./components/statement-table";
import { useStatement } from "./hooks/use-statement";

const EMPTY_WALLETS: Wallet[] = [];

export function StatementsView({ initialAccountNo }: { initialAccountNo: string | null }) {
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const wallets = walletsQuery.data ?? EMPTY_WALLETS;

  const [selectedAccountNo, setSelectedAccountNo] = React.useState<string | null>(initialAccountNo);
  const selectedWallet = wallets.find((wallet) => wallet.accountNo === selectedAccountNo) ?? null;

  // An explicit ?wallet= param wins and is remembered; otherwise restore the
  // last-used wallet so landing on Statements doesn't start from scratch.
  React.useEffect(() => {
    if (initialAccountNo) {
      UserPreferences.setLastStatementWallet(initialAccountNo);
      return;
    }
    const stored = UserPreferences.getLastStatementWallet();
    if (stored) {
      setSelectedAccountNo(stored);
    }
  }, [initialAccountNo]);

  function handleWalletChange(accountNo: string | null) {
    setSelectedAccountNo(accountNo);
    UserPreferences.setLastStatementWallet(accountNo);
  }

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
  } = useStatement(selectedWallet);

  return (
    <>
      <PageTopbar
        meta={<span>Debits, credits, and running balance for a wallet</span>}
        title="Statements"
      />
      <div className="flex flex-1 flex-col overflow-visible p-4">
        <Card className="flex min-h-0 flex-1 flex-col shadow-[var(--card-glow)]">
          <StatementTable
            entries={entries}
            isDownloadDisabled={!isRangeValid || !selectedWallet}
            isFetchingStatement={isFetchingStatement}
            limit={limit}
            noWalletSelected={!selectedWallet}
            onDownloadStatement={() => {
              if (!selectedWallet) {
                return;
              }
              void downloadStatement.start({ defaultRange: range, wallet: selectedWallet });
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
            page={page}
            range={range}
            rangeError={rangeError}
            statementError={statementError}
            totalCount={totalCount}
            totalPages={totalPages}
            walletCurrency={selectedWallet?.currency ?? null}
            walletFilter={
              <WalletSelect
                aria-label="Select wallet for statement"
                className="h-8! max-w-120 text-primary!"
                onChange={handleWalletChange}
                placeholder="Select Wallet"
                value={selectedAccountNo}
                wallets={wallets}
              />
            }
          />
        </Card>
      </div>
    </>
  );
}
