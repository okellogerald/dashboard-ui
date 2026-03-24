"use client";

import * as React from "react";
import { ArrowLeftRight, Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { TransferMutations } from "@/domains/transfer/queries";
import { WalletQueries } from "@/domains/wallet/queries";
import { resolveWalletKind } from "@/features/wallet-view/presenters";
import { formatCurrency } from "@/lib/formatters";
import { useFlow, type FlowPropsMap, Flow } from "@/lib/flows";
import type { Wallet } from "@/lib/tembo-dashboard";

type Props = FlowPropsMap[Flow.Transfer];
const EMPTY_WALLETS: Wallet[] = [];

/**
 * Groups disbursement wallets by currency and returns only currencies
 * that have at least 2 wallets (required for a transfer).
 */
function getTransferableWallets(wallets: Wallet[]) {
  const disbursementWallets = wallets.filter(
    (wallet) => resolveWalletKind(wallet) === "disbursement",
  );

  const byCurrency = new Map<string, Wallet[]>();

  for (const wallet of disbursementWallets) {
    const currency = wallet.currency;
    const group = byCurrency.get(currency) ?? [];
    group.push(wallet);
    byCurrency.set(currency, group);
  }

  // Only keep currencies with ≥2 wallets
  const validWallets: Wallet[] = [];

  for (const [, group] of byCurrency) {
    if (group.length >= 2) {
      validWallets.push(...group);
    }
  }

  return validWallets;
}

export default function TransferFlow({ fromAccountNo }: Props) {
  const { closeFlow } = useFlow();
  const walletsQuery = WalletQueries.useFetchAllWallets();
  const transferMutation = TransferMutations.useTransfer();

  const transferableWallets = React.useMemo(
    () => getTransferableWallets(walletsQuery.data ?? []),
    [walletsQuery.data],
  );

  const [sourceAccountNo, setSourceAccountNo] = React.useState(fromAccountNo ?? "");
  const [destinationAccountNo, setDestinationAccountNo] = React.useState("");
  const [rawAmount, setRawAmount] = React.useState(""); // digits only
  const [description, setDescription] = React.useState("");

  // Display amount with thousand separators (e.g., "1,234,567")
  const formattedAmount = rawAmount
    ? Number(rawAmount).toLocaleString("en-US")
    : "";

  const sourceWallet = transferableWallets.find(
    (wallet) => wallet.accountNo === sourceAccountNo,
  );

  // Destination options: same currency as source, excluding source itself
  const destinationOptions = React.useMemo(
    () =>
      sourceWallet
        ? transferableWallets.filter(
            (wallet) =>
              wallet.accountNo !== sourceAccountNo &&
              wallet.currency === sourceWallet.currency,
          )
        : EMPTY_WALLETS,
    [sourceAccountNo, sourceWallet, transferableWallets],
  );

  // Reset destination if it's no longer valid when source changes
  React.useEffect(() => {
    if (
      destinationAccountNo &&
      !destinationOptions.some((wallet) => wallet.accountNo === destinationAccountNo)
    ) {
      setDestinationAccountNo("");
    }
  }, [destinationAccountNo, destinationOptions]);

  const parsedAmount = Number(rawAmount);
  const isAmountValid =
    rawAmount !== "" &&
    Number.isInteger(parsedAmount) &&
    parsedAmount > 0;

  const canSubmit =
    sourceAccountNo &&
    destinationAccountNo &&
    isAmountValid &&
    description.trim().length > 0 &&
    !transferMutation.isPending;

  async function handleSubmit() {
    if (!canSubmit) {
      return;
    }

    try {
      const result = await transferMutation.mutateAsync({
        amount: parsedAmount,
        description: description.trim(),
        from: sourceAccountNo,
        to: destinationAccountNo,
      });

      toast.success(
        `Transfer successful. Ref: ${result.transactionRef}`,
      );
      closeFlow();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Transfer failed.",
      );
    }
  }

  // Loading state while wallets are fetching
  if (walletsQuery.isLoading) {
    return (
      <div className="flex h-full flex-col">
        <SheetHeader>
          <SheetTitle>Transfer</SheetTitle>
          <SheetDescription>
            Transfer funds between disbursement wallets.
          </SheetDescription>
        </SheetHeader>
        <SheetBody className="flex flex-1 items-center justify-center">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </SheetBody>
      </div>
    );
  }

  // No valid wallet pairs — show empty state
  if (transferableWallets.length < 2) {
    return (
      <div className="flex h-full flex-col">
        <SheetHeader>
          <SheetTitle>Transfer</SheetTitle>
          <SheetDescription>
            Transfer funds between disbursement wallets.
          </SheetDescription>
        </SheetHeader>
        <SheetBody className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted">
            <ArrowLeftRight className="size-6 text-muted-foreground" />
          </div>
          <div className="max-w-[18rem] space-y-1">
            <p className="text-sm font-medium text-foreground">
              Transfers unavailable
            </p>
            <p className="text-sm text-muted-foreground">
              You need at least two disbursement wallets in the same currency to
              make a transfer.
            </p>
          </div>
        </SheetBody>
        <SheetFooter>
          <Button onClick={closeFlow} variant="outline">
            Close
          </Button>
        </SheetFooter>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Transfer</SheetTitle>
        <SheetDescription>
          Transfer funds between disbursement wallets.
        </SheetDescription>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Source</h3>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              From wallet
            </p>
            <Select
              onValueChange={(value) => {
                setSourceAccountNo(value ?? "");
              }}
              value={sourceAccountNo}
            >
              <SelectTrigger className="h-10 w-full bg-background">
                <SelectValue placeholder="Select source wallet" />
              </SelectTrigger>
              <SelectContent>
                {transferableWallets.map((wallet) => (
                  <SelectItem key={wallet.accountNo} value={wallet.accountNo}>
                    {wallet.accountName} ({formatCurrency(wallet.balance.numericValue, wallet.currency)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Destination</h3>
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              To wallet
            </p>
            <Select
              disabled={!sourceAccountNo}
              onValueChange={(value) => {
                setDestinationAccountNo(value ?? "");
              }}
              value={destinationAccountNo}
            >
              <SelectTrigger className="h-10 w-full bg-background">
                <SelectValue
                  placeholder={
                    sourceAccountNo
                      ? "Select destination wallet"
                      : "Select a source wallet first"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {destinationOptions.map((wallet) => (
                  <SelectItem key={wallet.accountNo} value={wallet.accountNo}>
                    {wallet.accountName} ({formatCurrency(wallet.balance.numericValue, wallet.currency)})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Details</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Amount{sourceWallet ? ` (${sourceWallet.currency})` : ""}
              </p>
              <Input
                className="h-10 bg-background"
                inputMode="numeric"
                onChange={(event) => {
                  const digits = event.target.value.replace(/[^0-9]/g, "");
                  setRawAmount(digits);
                }}
                placeholder="Enter amount"
                value={formattedAmount}
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Description
              </p>
              <Input
                className="h-10 bg-background"
                maxLength={200}
                onChange={(event) => {
                  setDescription(event.target.value);
                }}
                placeholder="What is this transfer for?"
                value={description}
              />
            </div>
          </div>
        </section>
      </SheetBody>
      <SheetFooter>
        <Button onClick={closeFlow} variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={!canSubmit}
          onClick={() => {
            void handleSubmit();
          }}
        >
          {transferMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          Transfer
        </Button>
      </SheetFooter>
    </div>
  );
}
