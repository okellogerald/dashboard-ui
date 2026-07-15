"use client";

import { Settlement, Wallet } from "@temboplus/tembo-dashboard";
import { CREATE_SETTLEMENT_STATUS, WALLET_TYPE, WalletDTOSchemas } from "@temboplus/tembo-dashboard";
import { AlertTriangle, Landmark, Loader2, Send } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { getCreateSettlementStatusMessage } from "@/domains/settlement/messages";
import { SettlementMutations } from "@/domains/settlement/queries";
import { SETTLEMENT_CURRENCIES } from "@/domains/settlement/types";
import { VendorQueries } from "@/domains/vendor/queries";
import { WalletQueries } from "@/domains/wallet/queries";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { PanelSection } from "@/shared/components/ui/panel-section";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { Textarea } from "@/shared/components/ui/textarea";
import { BankFactory } from "@temboplus/frontend-core";

export type InitiateSettlementResult = {
  settlement: Settlement;
};

export interface InitiateSettlementLayoutProps {
  fromAccountNo?: string;
  onCancel?: () => void;
  onComplete?: (result: InitiateSettlementResult) => void;
}

const EMPTY_WALLETS: Wallet[] = [];

function getsettlementBankCountryCode(bankCode?: string): string | undefined {
  if (!bankCode) {
    return undefined;
  }

  try {
    return BankFactory.getInstance().create(bankCode)?.countryCode;
  } catch {
    return undefined;
  }
}

function isEligibleSettlementWallet(
  wallet: Wallet,
  settlementBankCountryCode: string,
): boolean {
  return (
    wallet.type === WALLET_TYPE.DISBURSEMENT &&
    wallet.countryCode === settlementBankCountryCode &&
    SETTLEMENT_CURRENCIES.includes(wallet.currency)
  );
}

export function InitiateSettlementLayout({
  fromAccountNo,
  onCancel,
  onComplete,
}: InitiateSettlementLayoutProps) {
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const vendorQuery = VendorQueries.useFetchVendorProfile();
  const createMutation = SettlementMutations.useCreateSettlement();

  const vendor = vendorQuery.data;
  const hasBankDetails = vendor?.hasBankDetails() ?? false;

  const settlementBankCountryCode = React.useMemo(
    () => getsettlementBankCountryCode(vendor?.bankCode ?? ""),
    [vendor?.bankCode],
  );

  const eligibleSourceWallets = React.useMemo(() => {
    if (!settlementBankCountryCode) {
      return EMPTY_WALLETS;
    }

    return (walletsQuery.data ?? EMPTY_WALLETS).reduce<Wallet[]>(
      (eligibleWallets, candidate) => {
        if (isEligibleSettlementWallet(candidate, settlementBankCountryCode)) {
          eligibleWallets.push(candidate);
        }

        return eligibleWallets;
      },
      [],
    );
  }, [walletsQuery.data, settlementBankCountryCode]);

  const [sourceAccountNo, setSourceAccountNo] = React.useState(
    fromAccountNo ?? "",
  );

  const [rawAmount, setRawAmount] = React.useState("");
  const [description, setDescription] = React.useState("");

  const sourceWallet = eligibleSourceWallets.find(
    (wallet) => wallet.accountNo === sourceAccountNo,
  );

  const parsedAmount = Number(rawAmount);
  const isAmountValid = rawAmount !== "" && Number.isInteger(parsedAmount) && parsedAmount > 0;
  // Display amount with thousand separators (e.g., "1,234,567") 
  const formattedAmount = rawAmount ? Number(rawAmount).toLocaleString("en-US") : "";

  const canSubmit =
    Boolean(sourceWallet) &&
    isAmountValid &&
    description.trim().length > 0 &&
    hasBankDetails &&
    !createMutation.isPending;

  async function handleSubmit() {
    if (!canSubmit) {
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        accountNo: sourceAccountNo,
        amount: parsedAmount,
        description: description.trim(),
      });

      if (result.status === CREATE_SETTLEMENT_STATUS.SUCCESS && result.settlement) {
        toast.success("Settlement request created. It is now pending approval.");
        onComplete?.({ settlement: result.settlement });
        return;
      }

      toast.error(getCreateSettlementStatusMessage(result.status));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Settlement request failed.");
    }
  }

  // Loading state while wallets/vendor are fetching
  if (walletsQuery.isLoading || vendorQuery.isLoading) {
    return (
      <div className="flex h-full flex-col">
        <SheetHeader>
          <SheetTitle>Initiate Settlement</SheetTitle>
          <SheetDescription>Move funds from a wallet to your bank account.</SheetDescription>
        </SheetHeader>
        <SheetBody className="flex flex-1 items-center justify-center">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </SheetBody>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Initiate Settlement</SheetTitle>
        <SheetDescription>Move funds from a wallet to your bank account</SheetDescription>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <PanelSection
          title="Settlement Bank Account"
          description="Settlement funds will be paid to this account"
        >
          {vendorQuery.isError ? (
            <div className="flex items-start gap-2 rounded-md bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-300">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />

              <span>
                Unable to load your bank details. {vendorQuery.error.message}
              </span>
            </div>
          ) : hasBankDetails ? (
            <div className="rounded-lg border bg-muted/30 p-4">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                  <Landmark className="size-4 text-primary" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {vendor?.bankAccountName || "Account name unavailable"}
                  </p>

                  <p className="mt-1 text-sm text-foreground">
                    {vendor?.bankAccountNo || "Account number unavailable"}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {vendor?.bankCode || "Bank unavailable"}
                  </p>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex items-start gap-2 rounded-md bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
              <Landmark className="mt-0.5 size-4 shrink-0" />

              <span>
                Your account has no settlement bank account configured. Contact
                support to set one up before initiating a settlement
              </span>
            </div>
          )}
        </PanelSection>

        <PanelSection
          description="The source wallet must be in the same currency as your settlement bank account."
          title="Source Wallet"
        >
          {eligibleSourceWallets.length === 0 ? (
            <div className="flex items-start gap-2 rounded-md bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                You have no wallets in a supported settlement currency (
                {SETTLEMENT_CURRENCIES.join(", ")}).
              </span>
            </div>
          ) : (
            <div>
              <Select
                onValueChange={(value) => {
                  setSourceAccountNo(value ?? "");
                }}
                value={sourceAccountNo}
              >
                <SelectTrigger className="w-full bg-background" size="sm">
                  <SelectValue placeholder="Select wallet" />
                </SelectTrigger>
                <SelectContent>
                  {eligibleSourceWallets.map((wallet) => (
                    <SelectItem key={wallet.accountNo} value={wallet.accountNo}>
                      {wallet.accountName} ({wallet.balance.label})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </PanelSection>

        <PanelSection title="Details">
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Amount{sourceWallet ? ` (${sourceWallet.currency})` : ""}
              </p>
              <Input
                className="bg-background"
                inputMode="numeric"
                onChange={(event) => {
                  const digits = event.target.value.replace(/[^0-9]/g, "");
                  setRawAmount(digits);
                }}
                placeholder="Enter amount"
                size="sm"
                value={formattedAmount}
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Description</p>
              <Textarea
                className="bg-background"
                maxLength={200}
                onChange={(event) => {
                  setDescription(event.target.value);
                }}
                placeholder="What is this settlement for?"
                rows={3}
                value={description}
              />
            </div>
          </div>
        </PanelSection>
      </SheetBody>
      <SheetFooter>
        <Button onClick={onCancel} variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={!canSubmit}
          onClick={() => {
            void handleSubmit();
          }}
        >
          {createMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          Initiate Settlement
        </Button>
      </SheetFooter>
    </div>
  );
}
