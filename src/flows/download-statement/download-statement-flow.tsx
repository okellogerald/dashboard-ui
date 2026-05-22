"use client";

import * as React from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import { Input } from "@/shared/components/ui/input";
import {
  SheetBody,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { WalletClient } from "@/domains/wallet/client";
import type { WalletStatementRange } from "@/domains/wallet/types";
import {
  parseDateInput,
  statementDefaultRange,
  toDateInputValue,
} from "@/shared/lib/date";
import { formatCurrency } from "@/shared/lib/formatters";
import { useFlow, type FlowPropsMap, Flow } from "@/flows";
import { UnauthorizedError } from "@/shared/lib/api";
import { toWalletViewModel } from "@/shared/lib/wallet-view/presenters";
import { Label } from "@/shared/components/ui/label";
import { RadioGroupItem } from "@/shared/components/ui/radio-group";
import { RadioGroup } from "@base-ui/react";

type Props = FlowPropsMap[Flow.DownloadStatement];

function getDefaultRange(): WalletStatementRange {
  const range = statementDefaultRange();
  return {
    endDate: toDateInputValue(range.end),
    startDate: toDateInputValue(range.start),
  };
}

export default function DownloadStatementFlow({ defaultRange, wallet }: Props) {
  const { closeFlow } = useFlow();
  const [range, setRange] = React.useState<WalletStatementRange>(
    () => defaultRange ?? getDefaultRange(),
  );
  const [isPending, setIsPending] = React.useState(false);
  const [exportFormat, setExportFormat] = React.useState<"csv" | "excel">(
    "excel",
  );

  async function handleDownload() {
    const startDate = parseDateInput(range.startDate);
    const endDate = parseDateInput(range.endDate);

    if (!startDate || !endDate || startDate.getTime() > endDate.getTime()) {
      toast.error("Choose a valid statement date range.");
      return;
    }

    try {
      setIsPending(true);
      await WalletClient.downloadWalletStatement(wallet.accountNo, range, exportFormat);
      toast.success("Wallet statement downloaded.");
      closeFlow();
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return;
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Wallet statement download failed.",
      );
    } finally {
      setIsPending(false);
    }
  }

  const viewModel = toWalletViewModel(wallet);

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Download Statement</SheetTitle>
        <SheetDescription>
          Export a statement for {wallet.accountName}.
        </SheetDescription>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">Wallet</h3>
          <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Account Name
              </p>
              <div className="text-sm text-foreground">
                {wallet.accountName}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Type</p>
              <div className="text-sm text-foreground">
                {viewModel.typeLabel}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Available Balance
              </p>
              <div className="text-sm text-foreground">
                {formatCurrency(wallet.balance.numericValue, wallet.currency)}
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Account Number
              </p>
              <div className="text-sm text-foreground">
                <CopyableValue
                  value={wallet.accountNo}
                  valueClassName="text-xs"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Statement Range
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                Start Date
              </p>
              <Input
                onChange={(event) => {
                  setRange((current) => ({
                    ...current,
                    startDate: event.target.value,
                  }));
                }}
                type="date"
                value={range.startDate}
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                End Date
              </p>
              <Input
                onChange={(event) => {
                  setRange((current) => ({
                    ...current,
                    endDate: event.target.value,
                  }));
                }}
                type="date"
                value={range.endDate}
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            An Excel file will be generated for the selected date range.
          </p>
        </section>
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-foreground">
            Export Format
          </h3>

          <RadioGroup
            value={exportFormat}
            onValueChange={(value) => setExportFormat(value)}
            className="grid gap-3 sm:grid-cols-2"
          >
            <Label
              htmlFor="csv"
              className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 hover:bg-muted/50"
            >
              <RadioGroupItem value="csv" id="csv" />
              <div className="space-y-1">
                <p className="text-sm font-medium">CSV</p>
                <p className="text-xs text-muted-foreground">
                  Export as a .csv file
                </p>
              </div>
            </Label>

            <Label
              htmlFor="excel"
              className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 hover:bg-muted/50"
            >
              <RadioGroupItem value="excel" id="excel" />
              <div className="space-y-1">
                <p className="text-sm font-medium">Excel</p>
                <p className="text-xs text-muted-foreground">
                  Export as a .xlsx file
                </p>
              </div>
            </Label>
          </RadioGroup>
        </section>
      </SheetBody>
      <SheetFooter>
        <Button onClick={closeFlow} variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={isPending}
          onClick={() => {
            void handleDownload();
          }}
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Download className="size-4" />
          )}
          Download Statement
        </Button>
      </SheetFooter>
    </div>
  );
}
