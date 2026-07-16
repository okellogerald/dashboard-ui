"use client";

import { Country } from "@temboplus/frontend-core";
import type { Wallet } from "@temboplus/tembo-dashboard";
import { type DetailItem, DetailSection } from "@/flows/_shared/detail-section";
import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import { SheetBody, SheetFooter, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { toWalletViewModel } from "@/shared/lib/wallet-view/presenters";

export interface ViewWalletInfoLayoutProps {
  onClose?: () => void;
  wallet: Wallet;
}

function renderWalletInfoItems(wallet: Wallet): DetailItem[] {
  const viewModel = toWalletViewModel(wallet);
  const country = Country.fromCode(wallet.countryCode);
  const countryLabel = country ? `${country.flagEmoji} ${country.name}` : wallet.countryCode;

  return [
    { label: "Name", value: viewModel.wallet.accountName },
    { label: "Type", value: <WalletTypeBadge wallet={wallet} /> },
    {
      label: "Country",
      value: countryLabel,
    },
    {
      label: "Account Number",
      value: <CopyableValue compact={false} value={wallet.accountNo} />,
    },
    { label: "Currency", value: wallet.currency },
    {
      label: "Available Balance",
      value: wallet.balance.label,
    },
  ];
}

export function ViewWalletInfoLayout({ onClose, wallet }: ViewWalletInfoLayoutProps) {
  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Wallet Information</SheetTitle>
      </SheetHeader>
      <SheetBody>
        <DetailSection items={renderWalletInfoItems(wallet)} />
      </SheetBody>
      <SheetFooter>
        <Button onClick={onClose} variant="outline">
          Close
        </Button>
      </SheetFooter>
    </div>
  );
}
