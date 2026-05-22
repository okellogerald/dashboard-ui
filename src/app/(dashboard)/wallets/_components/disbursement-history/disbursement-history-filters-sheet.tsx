import * as React from "react";
import { format, parseISO } from "date-fns";

import {
  BANK_PAYOUT_CHANNEL,
  MOBILE_PAYOUT_CHANNEL,
  PAYOUT_STATUS,
  type PAYOUT_CHANNEL,
} from "@temboplus/tembo-dashboard";

import { AmountInput } from "@/shared/components/ui/amount-input";
import { Button } from "@/shared/components/ui/button";
import {
  DatePicker,
  DateRangePicker,
} from "@/shared/components/ui/date-picker";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { PanelSection } from "@/shared/components/ui/panel-section";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { TextChipInput } from "@/shared/components/ui/text-chip-input";
import {
  DisbursementHistoryDateFilterMode,
  type DisbursementHistoryFilters,
} from "@/domains/disbursement/history";

function parseFilterDate(value: string | null | undefined) {
  return value ? parseISO(value) : undefined;
}

function formatFilterDate(date: Date | undefined) {
  return date ? format(date, "yyyy-MM-dd") : null;
}

type DisbursementHistoryFiltersSheetProps = {
  draftFilters: DisbursementHistoryFilters;
  onApply: () => void;
  onClose: () => void;
  onReset: () => void;
  open: boolean;
  setDraftFilters: React.Dispatch<
    React.SetStateAction<DisbursementHistoryFilters>
  >;
};

const payoutChannelOptions: PAYOUT_CHANNEL[] = [
  ...Object.values(MOBILE_PAYOUT_CHANNEL),
  BANK_PAYOUT_CHANNEL.BANK,
];

export function DisbursementHistoryFiltersSheet({
  draftFilters,
  onApply,
  onClose,
  onReset,
  open,
  setDraftFilters,
}: DisbursementHistoryFiltersSheetProps) {
  function updateDraftFilters(updates: Partial<DisbursementHistoryFilters>) {
    setDraftFilters((current) => ({
      ...current,
      ...updates,
      page: 1,
    }));
  }

  return (
    <Sheet
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
      open={open}
    >
      <SheetContent className="sm:max-w-[32rem]" side="right">
        <SheetHeader>
          <SheetTitle>Filter Disbursement Transactions</SheetTitle>
        </SheetHeader>
        <SheetBody className="space-y-5">
          <PanelSection title="Status">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Channel
                </p>
                <Select
                  onValueChange={(value) => {
                    updateDraftFilters({
                      channel:
                        value === "Any Service"
                          ? null
                          : (value as PAYOUT_CHANNEL),
                    });
                  }}
                  value={draftFilters.channel ?? "Any Service"}
                >
                  <SelectTrigger className="w-full bg-background" size="sm">
                    <SelectValue placeholder="serviceCode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any Service">Any Service</SelectItem>
                    {payoutChannelOptions.map((channel) => (
                      <SelectItem key={channel} value={channel}>
                        {channel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Status
                </p>
                <Select
                  onValueChange={(value) => {
                    updateDraftFilters({
                      status:
                        value === "Any Status"
                          ? null
                          : (value as PAYOUT_STATUS),
                    });
                  }}
                  value={draftFilters.status ?? "Any Status"}
                >
                  <SelectTrigger className="w-full bg-background" size="sm">
                    <SelectValue placeholder="statusCodeText" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any Status">Any Status</SelectItem>
                    {Object.values(PAYOUT_STATUS).map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </PanelSection>

          <PanelSection title="Fields">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">ID</p>
                <TextChipInput
                  ariaLabel="Filter by TemboPlus TXN ID"
                  onChange={(next) => {
                    updateDraftFilters({ idIn: next });
                  }}
                  placeholder=""
                  value={draftFilters.idIn}
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Account Number
                </p>
                <Input
                  className="bg-background"
                  onChange={(event) => {
                    updateDraftFilters({ msisdn: event.target.value });
                  }}
                  // placeholder="MSISDN or bank account value"
                  size="sm"
                  value={draftFilters.msisdn}
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Partner Reference
                </p>
                <TextChipInput
                  ariaLabel="Filter by partner reference"
                  onChange={(next) => {
                    updateDraftFilters({ refIn: next });
                  }}
                  placeholder=""
                  value={draftFilters.refIn}
                />
              </div>
            </div>
          </PanelSection>

          <PanelSection title="Amount">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Min. Amount
                </p>
                <AmountInput
                  className="bg-background"
                  onValueChange={(value) => {
                    updateDraftFilters({ minAmount: value });
                  }}
                  size="sm"
                  value={draftFilters.minAmount}
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Max. Amount
                </p>
                <AmountInput
                  className="bg-background"
                  onValueChange={(value) => {
                    updateDraftFilters({ maxAmount: value });
                  }}
                  size="sm"
                  value={draftFilters.maxAmount}
                />
              </div>
            </div>
          </PanelSection>

          <PanelSection title="Date">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Date Filter Mode
                </p>
                <Select
                  onValueChange={(value) => {
                    updateDraftFilters({
                      dateFilterMode:
                        value as DisbursementHistoryDateFilterMode,
                      endDate: null,
                      startDate: null,
                    });
                  }}
                  value={draftFilters.dateFilterMode}
                >
                  <SelectTrigger className="w-full bg-background" size="sm">
                    <SelectValue placeholder="dateFilterMode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={DisbursementHistoryDateFilterMode.On}>
                      On
                    </SelectItem>
                    <SelectItem value={DisbursementHistoryDateFilterMode.Between}>
                      Between
                    </SelectItem>
                    <SelectItem value={DisbursementHistoryDateFilterMode.Before}>
                      Before
                    </SelectItem>
                    <SelectItem value={DisbursementHistoryDateFilterMode.After}>
                      After
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {draftFilters.dateFilterMode === DisbursementHistoryDateFilterMode.On && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Date
                  </p>
                  <DatePicker
                    onValueChange={(date) => {
                      const value = formatFilterDate(date);
                      updateDraftFilters({
                        endDate: value,
                        startDate: value,
                      });
                    }}
                    value={parseFilterDate(draftFilters.startDate)}
                  />
                </div>
              )}

              {draftFilters.dateFilterMode === DisbursementHistoryDateFilterMode.Between && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Date Range
                  </p>
                  <DateRangePicker
                    onValueChange={(range) => {
                      updateDraftFilters({
                        endDate: formatFilterDate(range?.to),
                        startDate: formatFilterDate(range?.from),
                      });
                    }}
                    value={
                      draftFilters.startDate || draftFilters.endDate
                        ? {
                            from: parseFilterDate(draftFilters.startDate),
                            to: parseFilterDate(draftFilters.endDate),
                          }
                        : undefined
                    }
                  />
                </div>
              )}

              {draftFilters.dateFilterMode === DisbursementHistoryDateFilterMode.Before && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    End Date
                  </p>
                  <DatePicker
                    onValueChange={(date) => {
                      updateDraftFilters({
                        endDate: formatFilterDate(date),
                        startDate: null,
                      });
                    }}
                    value={parseFilterDate(draftFilters.endDate)}
                  />
                </div>
              )}

              {draftFilters.dateFilterMode === DisbursementHistoryDateFilterMode.After && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Start Date
                  </p>
                  <DatePicker
                    onValueChange={(date) => {
                      updateDraftFilters({
                        endDate: null,
                        startDate: formatFilterDate(date),
                      });
                    }}
                    value={parseFilterDate(draftFilters.startDate)}
                  />
                </div>
              )}
            </div>
          </PanelSection>
        </SheetBody>
        <SheetFooter className="justify-between">
          <Button onClick={onReset} variant="outline">
            Reset
          </Button>
          <div className="flex items-center gap-2">
            <Button onClick={onClose} variant="ghost">
              Cancel
            </Button>
            <Button onClick={onApply}>Apply Filters</Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
