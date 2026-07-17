"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import { format } from "date-fns";
import { Download, Loader2 } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { WalletClient } from "@/domains/wallet/client";
import type { WalletStatementRange } from "@/domains/wallet/types";
import { SummaryRow } from "@/flows/_shared/summary-row";
import { AmountValue } from "@/shared/components/ui/amount-value";
import { Button } from "@/shared/components/ui/button";
import { DateRangePicker } from "@/shared/components/ui/date-picker";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { PanelSection } from "@/shared/components/ui/panel-section";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
import { SheetBody, SheetFooter, SheetHeader, SheetTitle } from "@/shared/components/ui/sheet";
import { WalletTypeBadge } from "@/shared/components/wallet-type-badge";
import { UnauthorizedError } from "@/shared/lib/api";
import { parseDateInput, statementDefaultRange, toDateInputValue } from "@/shared/lib/date/date";
import { useTimezone } from "@/shared/lib/date/timezone";

export type DownloadStatementResult = {
  downloaded: true;
};

export interface DownloadStatementLayoutProps {
  defaultRange?: WalletStatementRange;
  onCancel?: () => void;
  onComplete?: (result: DownloadStatementResult) => void;
  wallet: Wallet;
}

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

export function DownloadStatementLayout({
  defaultRange,
  onCancel,
  onComplete,
  wallet,
}: DownloadStatementLayoutProps) {
  const [timezone] = useTimezone();
  const [range, setRange] = React.useState<WalletStatementRange>(
    () => defaultRange ?? getDefaultRange(),
  );
  const [isPending, setIsPending] = React.useState(false);
  const [exportFormat, setExportFormat] = React.useState<"csv" | "excel">("excel");

  async function handleDownload() {
    const startDate = parseDateInput(range.startDate);
    const endDate = parseDateInput(range.endDate);

    if (!startDate || !endDate || startDate.getTime() > endDate.getTime()) {
      toast.error("Choose a valid statement date range.");
      return;
    }

    try {
      setIsPending(true);
      await WalletClient.downloadWalletStatement(wallet.accountNo, range, exportFormat, timezone);
      toast.success("Wallet statement exported.");
      onComplete?.({ downloaded: true });
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        return;
      }

      toast.error(error instanceof Error ? error.message : "Wallet statement export failed.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <SheetHeader>
        <SheetTitle>Export Statement</SheetTitle>
      </SheetHeader>
      <SheetBody className="space-y-5">
        <PanelSection title="Wallet">
          <dl>
            <SummaryRow label="Account">
              <span className="truncate">{wallet.accountName}</span>
              <WalletTypeBadge wallet={wallet} />
            </SummaryRow>
            <SummaryRow label="Available Balance">
              <AmountValue amount={wallet.balance.numericValue} currency={wallet.currency} />
            </SummaryRow>
          </dl>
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
                    to: range.endDate ? (parseDateInput(range.endDate) ?? undefined) : undefined,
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
                <RadioGroupItem id={`export-format-${option.value}`} value={option.value} />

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
        <Button onClick={onCancel} variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={isPending}
          onClick={() => {
            void handleDownload();
          }}
        >
          {isPending ? (
            <Loader2 className="animate-spin" data-icon="inline-start" />
          ) : (
            <Download data-icon="inline-start" />
          )}
          Export Statement
        </Button>
      </SheetFooter>
    </div>
  );
}
