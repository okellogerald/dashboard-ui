import { COLLECTION_CHANNEL, COLLECTION_STATUS, type Wallet } from "@temboplus/tembo-dashboard";
import { format, parseISO } from "date-fns";
import type * as React from "react";
import {
  CollectionHistoryDateFilterMode,
  type CollectionHistoryFilters,
} from "@/domains/collection/history";
import { AmountInput } from "@/shared/components/ui/amount-input";
import { Button } from "@/shared/components/ui/button";
import { DatePicker, DateRangePicker } from "@/shared/components/ui/date-picker";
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
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import { Switch } from "@/shared/components/ui/switch";
import { TextChipInput } from "@/shared/components/ui/text-chip-input";
import { TimeInput } from "@/shared/components/ui/time-input";
import { WalletSelect } from "@/shared/components/wallet-select";
import { useTimezone } from "@/shared/lib/date/timezone";

function parseFilterDate(value: string | null | undefined) {
  return value ? parseISO(value) : undefined;
}

function formatFilterDate(date: Date | undefined) {
  return date ? format(date, "yyyy-MM-dd") : null;
}

type CollectionHistoryFiltersSheetProps = {
  draftFilters: CollectionHistoryFilters;
  onApply: () => void;
  onClose: () => void;
  onReset: () => void;
  open: boolean;
  setDraftFilters: React.Dispatch<React.SetStateAction<CollectionHistoryFilters>>;
  wallets: Wallet[];
};

export function CollectionHistoryFiltersSheet({
  draftFilters,
  onApply,
  onClose,
  onReset,
  open,
  setDraftFilters,
  wallets,
}: CollectionHistoryFiltersSheetProps) {
  const [timezone] = useTimezone();

  function updateDraftFilters(updates: Partial<CollectionHistoryFilters>) {
    setDraftFilters((current) => ({
      ...current,
      ...updates,
      page: 1,
    }));
  }

  function toggleIncludeTime(next: boolean) {
    updateDraftFilters(
      next
        ? {
            endTime: draftFilters.endTime ?? "23:59",
            includeTime: true,
            startTime: draftFilters.startTime ?? "00:00",
          }
        : { endTime: null, includeTime: false, startTime: null },
    );
  }

  const isOnMode = draftFilters.dateFilterMode === CollectionHistoryDateFilterMode.On;
  const showStartTime =
    isOnMode ||
    draftFilters.dateFilterMode === CollectionHistoryDateFilterMode.Between ||
    draftFilters.dateFilterMode === CollectionHistoryDateFilterMode.After;
  const showEndTime =
    isOnMode ||
    draftFilters.dateFilterMode === CollectionHistoryDateFilterMode.Between ||
    draftFilters.dateFilterMode === CollectionHistoryDateFilterMode.Before;
  // Time only meaningful once the corresponding date is set; the switch
  // itself is gated until at least one applicable date exists.
  const canEnableTime =
    (showStartTime && Boolean(draftFilters.startDate)) ||
    (showEndTime && Boolean(draftFilters.endDate));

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
          <SheetTitle>Filter Transactions</SheetTitle>
        </SheetHeader>
        <SheetBody className="space-y-5">
          <PanelSection title="Wallet">
            <WalletSelect
              allowAll
              aria-label="Filter collections by wallet"
              className="w-full"
              onChange={(walletId) => {
                updateDraftFilters({ walletId });
              }}
              value={draftFilters.walletId}
              valueBy="id"
              wallets={wallets}
            />
          </PanelSection>
          <PanelSection title="Status">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Channel</p>
                <Select
                  onValueChange={(value) => {
                    updateDraftFilters({
                      channel: value === "Any Channel" ? null : (value as COLLECTION_CHANNEL),
                    });
                  }}
                  value={draftFilters.channel ?? "Any Channel"}
                >
                  <SelectTrigger className="w-full bg-background" size="sm">
                    <SelectValue placeholder="channel" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any Channel">Any Channel</SelectItem>
                    {Object.values(COLLECTION_CHANNEL).map((channel) => (
                      <SelectItem key={channel} value={channel}>
                        {channel}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Status</p>
                <Select
                  onValueChange={(value) => {
                    updateDraftFilters({
                      status: value === "Any Status" ? null : (value as COLLECTION_STATUS),
                    });
                  }}
                  value={draftFilters.status ?? "Any Status"}
                >
                  <SelectTrigger className="w-full bg-background" size="sm">
                    <SelectValue placeholder="status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Any Status">Any Status</SelectItem>
                    {Object.values(COLLECTION_STATUS).map((status) => (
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
                <p className="text-xs font-medium text-muted-foreground">Account Number</p>
                <Input
                  className="bg-background"
                  onChange={(event) => {
                    updateDraftFilters({ msisdn: event.target.value });
                  }}
                  // placeholder="MSISDN"
                  size="sm"
                  value={draftFilters.msisdn}
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Partner Reference</p>
                <TextChipInput
                  ariaLabel="Filter by partner reference"
                  onChange={(next) => {
                    updateDraftFilters({ referenceIn: next });
                  }}
                  placeholder=""
                  value={draftFilters.referenceIn}
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Channel Reference</p>
                <Input
                  className="bg-background"
                  onChange={(event) => {
                    updateDraftFilters({
                      partnerReference: event.target.value,
                    });
                  }}
                  // placeholder="Partner reference"
                  size="sm"
                  value={draftFilters.partnerReference}
                />
              </div>
            </div>
          </PanelSection>

          <PanelSection title="Amount">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Min. Amount</p>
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
                <p className="text-xs font-medium text-muted-foreground">Max. Amount</p>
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
                <p className="text-xs font-medium text-muted-foreground">Date Filter Mode</p>
                <Select
                  onValueChange={(value) => {
                    updateDraftFilters({
                      dateFilterMode: value as CollectionHistoryDateFilterMode,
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
                    <SelectItem value={CollectionHistoryDateFilterMode.On}>On</SelectItem>
                    <SelectItem value={CollectionHistoryDateFilterMode.Between}>Between</SelectItem>
                    <SelectItem value={CollectionHistoryDateFilterMode.Before}>Before</SelectItem>
                    <SelectItem value={CollectionHistoryDateFilterMode.After}>After</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {draftFilters.dateFilterMode === CollectionHistoryDateFilterMode.On && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Date</p>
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

              {draftFilters.dateFilterMode === CollectionHistoryDateFilterMode.Between && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Date Range</p>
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

              {draftFilters.dateFilterMode === CollectionHistoryDateFilterMode.Before && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">End Date</p>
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

              {draftFilters.dateFilterMode === CollectionHistoryDateFilterMode.After && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Start Date</p>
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

            <div className="mt-4 space-y-3 border-t border-border pt-4">
              <label
                className="flex items-center justify-between gap-3"
                htmlFor="collection-include-time"
              >
                <span className="space-y-0.5">
                  <span className="block text-sm font-medium text-foreground">Include time</span>
                  <span className="block text-xs text-muted-foreground">
                    {canEnableTime
                      ? "Filter by specific start and end times instead of full days."
                      : "Pick a date first to narrow by time."}
                  </span>
                </span>
                <Switch
                  checked={draftFilters.includeTime}
                  // Allow turning off even when no dates are set, so the
                  // user can always escape the time-filter state.
                  disabled={!canEnableTime && !draftFilters.includeTime}
                  id="collection-include-time"
                  onCheckedChange={toggleIncludeTime}
                />
              </label>

              {draftFilters.includeTime && (
                <div className="flex flex-wrap items-end gap-3">
                  {showStartTime && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        {isOnMode ? "From" : "Start time"}
                      </p>
                      <TimeInput
                        disabled={!draftFilters.startDate}
                        onChange={(next) => {
                          updateDraftFilters({ startTime: next });
                        }}
                        value={draftFilters.startTime ?? ""}
                      />
                    </div>
                  )}
                  {showEndTime && (
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        {isOnMode ? "Until" : "End time"}
                      </p>
                      <TimeInput
                        disabled={!draftFilters.endDate}
                        onChange={(next) => {
                          updateDraftFilters({ endTime: next });
                        }}
                        value={draftFilters.endTime ?? ""}
                      />
                    </div>
                  )}
                  <p className="ml-auto text-xs text-muted-foreground">Times in {timezone}</p>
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
