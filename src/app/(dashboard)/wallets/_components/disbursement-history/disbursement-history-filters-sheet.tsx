import * as React from "react";

import {
  BANK_PAYOUT_CHANNEL,
  MOBILE_PAYOUT_CHANNEL,
  PAYOUT_STATUS,
  type PAYOUT_CHANNEL,
} from "@temboplus/tembo-dashboard";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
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
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import type {
  DisbursementHistoryDateFilterMode,
  DisbursementHistoryFilters,
} from "@/domains/disbursement/history";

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

function PanelSection({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {children}
    </section>
  );
}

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
      <SheetContent side="right">
        <div className="flex h-full flex-col">
          <SheetHeader>
            <SheetTitle>Filter Disbursement Transactions</SheetTitle>
            <SheetDescription>
              Adjust disbursement history filters for the selected wallet.
            </SheetDescription>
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
                  <Input
                    className="bg-background"
                    onChange={(event) => {
                      updateDraftFilters({ id: event.target.value });
                    }}
                    placeholder="TemboPlus TXN ID"
                    size="sm"
                    value={draftFilters.id}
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
                  <Input
                    className="bg-background"
                    onChange={(event) => {
                      updateDraftFilters({ ref: event.target.value });
                    }}
                    // placeholder="Transaction ref"
                    size="sm"
                    value={draftFilters.ref}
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
                  <Input
                    className="bg-background"
                    min="0"
                    onChange={(event) => {
                      updateDraftFilters({ minAmount: event.target.value });
                    }}
                    // placeholder="0"
                    size="sm"
                    type="number"
                    value={draftFilters.minAmount}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Max. Amount
                  </p>
                  <Input
                    className="bg-background"
                    min="0"
                    onChange={(event) => {
                      updateDraftFilters({ maxAmount: event.target.value });
                    }}
                    // placeholder="0"
                    size="sm"
                    type="number"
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
                      <SelectItem value="on">on</SelectItem>
                      <SelectItem value="between">between</SelectItem>
                      <SelectItem value="before">before</SelectItem>
                      <SelectItem value="after">after</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {draftFilters.dateFilterMode === "on" && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Date
                    </p>
                    <Input
                      className="bg-background"
                      onChange={(event) => {
                        const value = event.target.value || null;
                        updateDraftFilters({
                          endDate: value,
                          startDate: value,
                        });
                      }}
                      size="sm"
                      type="date"
                      value={draftFilters.startDate ?? ""}
                    />
                  </div>
                )}

                {draftFilters.dateFilterMode === "between" && (
                  <>
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        Start Date
                      </p>
                      <Input
                        className="bg-background"
                        onChange={(event) => {
                          updateDraftFilters({
                            startDate: event.target.value || null,
                          });
                        }}
                        size="sm"
                        type="date"
                        value={draftFilters.startDate ?? ""}
                      />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-medium text-muted-foreground">
                        End Date
                      </p>
                      <Input
                        className="bg-background"
                        onChange={(event) => {
                          updateDraftFilters({
                            endDate: event.target.value || null,
                          });
                        }}
                        size="sm"
                        type="date"
                        value={draftFilters.endDate ?? ""}
                      />
                    </div>
                  </>
                )}

                {draftFilters.dateFilterMode === "before" && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      End Date
                    </p>
                    <Input
                      className="bg-background"
                      onChange={(event) => {
                        updateDraftFilters({
                          endDate: event.target.value || null,
                          startDate: null,
                        });
                      }}
                      size="sm"
                      type="date"
                      value={draftFilters.endDate ?? ""}
                    />
                  </div>
                )}

                {draftFilters.dateFilterMode === "after" && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Start Date
                    </p>
                    <Input
                      className="bg-background"
                      onChange={(event) => {
                        updateDraftFilters({
                          endDate: null,
                          startDate: event.target.value || null,
                        });
                      }}
                      size="sm"
                      type="date"
                      value={draftFilters.startDate ?? ""}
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
        </div>
      </SheetContent>
    </Sheet>
  );
}
