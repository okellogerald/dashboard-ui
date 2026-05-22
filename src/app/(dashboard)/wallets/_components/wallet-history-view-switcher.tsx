import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { WalletHistoryView } from "./wallet-history-view";

type WalletHistoryViewSwitcherProps = {
  onValueChange: (value: WalletHistoryView) => void;
  value: WalletHistoryView;
};

export function WalletHistoryViewSwitcher({
  onValueChange,
  value,
}: WalletHistoryViewSwitcherProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        onValueChange(next as WalletHistoryView);
      }}
    >
      <TabsList className="h-7" variant="line">
        <TabsTrigger
          value={WalletHistoryView.TransactionsHistory}
          className="h-7 px-1 text-sm font-medium"
        >
          Transactions
        </TabsTrigger>

        <TabsTrigger
          value={WalletHistoryView.WalletStatement}
          className="h-7 px-1 text-sm font-medium"
        >
          Statement
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
