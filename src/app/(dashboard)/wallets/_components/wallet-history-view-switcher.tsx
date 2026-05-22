// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "@/shared/components/ui/select";
// import { WalletHistoryView } from "@/app/(dashboard)/wallets/_components/wallet-history-view";

import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { WalletHistoryView } from "./wallet-history-view";

// type WalletHistoryViewSwitcherProps = {
//   onValueChange: (value: WalletHistoryView) => void;
//   value: WalletHistoryView;
// };

// export function WalletHistoryViewSwitcher({
//   onValueChange,
//   value,
// }: WalletHistoryViewSwitcherProps) {
//   return (
//     <Select
//       onValueChange={(next) => {
//         onValueChange(next as WalletHistoryView);
//       }}
//       value={value}
//     >
//       <SelectTrigger
//         aria-label="Select wallet view"
//         className="w-full max-w-50 bg-background"
//         size="sm"
//       >
//         <SelectValue className={"text-sm"} />
//       </SelectTrigger>
//       <SelectContent align="start" alignItemWithTrigger={false}>
//         <SelectItem value={WalletHistoryView.TransactionsHistory}>
//           Transactions History
//         </SelectItem>
//         <SelectItem value={WalletHistoryView.WalletStatement}>
//           Wallet Statement
//         </SelectItem>
//       </SelectContent>
//     </Select>
//   );
// }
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
          History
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
