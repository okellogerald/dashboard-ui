"use client";

import * as React from "react";
import { format } from "date-fns";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/shared/components/ui/button";
import { CopyableValue } from "@/shared/components/ui/copyable-value";
import { DateRangePicker } from "@/shared/components/ui/date-picker";
import { PanelSection } from "@/shared/components/ui/panel-section";
import {
  SheetBody,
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
import { useTimezone } from "@/shared/lib/timezone";
import { UnauthorizedError } from "@/shared/lib/api";
import { toWalletViewModel } from "@/shared/lib/wallet-view/presenters";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import { Field, FieldLabel } from "@/shared/components/ui/field";

type Props = FlowPropsMap[Flow.DownloadStatement];

function getDefaultRange(): WalletStatementRange {
  const range = statementDefaultRange();
  return {
    endDate: toDateInputValue(range.end),
    startDate: toDateInputValue(range.start),
  };
}

enum ExportFormat {
  CSV = "csv",
  Excel = "excel",
}

const exportFormatOptions = [
  {
    value: ExportFormat.CSV,
    label: "CSV",
  },
  {
    value: ExportFormat.Excel,
    label: "Excel",
  },
] as const;

export default function DownloadStatementFlow({ defaultRange, wallet }: Props) {
  const { closeFlow } = useFlow();
  const [timezone] = useTimezone();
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
      await WalletClient.downloadWalletStatement(
        wallet.accountNo,
        range,
        exportFormat,
        timezone,
      );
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
      </SheetHeader>
      <SheetBody className="space-y-5">
        <PanelSection title="Wallet">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
              Account Name
            </p>
            <div className="text-sm text-foreground">{wallet.accountName}</div>
          </div>
          <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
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
        </PanelSection>

        <PanelSection
          description="Pick the date range to include in the export."
          title="Statement Range"
        >
          <DateRangePicker
            onValueChange={(next) => {
              setRange({
                endDate: next?.to ? format(next.to, "yyyy-MM-dd") : "",
                startDate: next?.from ? format(next.from, "yyyy-MM-dd") : "",
              });
            }}
            value={
              range.startDate || range.endDate
                ? {
                    from: range.startDate
                      ? (parseDateInput(range.startDate) ?? undefined)
                      : undefined,
                    to: range.endDate
                      ? (parseDateInput(range.endDate) ?? undefined)
                      : undefined,
                  }
                : undefined
            }
          />
        </PanelSection>
        <PanelSection title="Export Format">
          <RadioGroup
            value={exportFormat}
            onValueChange={(value) => {
              setExportFormat(value as ExportFormat);
            }}
            className="w-fit flex gap-4"
          >
            {exportFormatOptions.map((option) => (
              <Field key={option.value} orientation="horizontal">
                <RadioGroupItem
                  id={`export-format-${option.value}`}
                  value={option.value}
                />

                <FieldLabel
                  htmlFor={`export-format-${option.value}`}
                  className="cursor-pointer font-medium"
                >
                  {option.label}
                </FieldLabel>
              </Field>
            ))}
          </RadioGroup>
        </PanelSection>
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
