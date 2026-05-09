import * as React from "react";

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
  DateFilterMode,
  WalletViewFilters,
  WalletViewStatus,
} from "@/shared/lib/wallet-view/types";

type WalletFiltersSheetProps = {
  channelOptions: string[];
  draftFilters: WalletViewFilters;
  onApply: () => void;
  onClose: () => void;
  onReset: () => void;
  open: boolean;
  setDraftFilters: React.Dispatch<React.SetStateAction<WalletViewFilters>>;
  statusOptions: string[];
};

function PanelSection({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      {children}
    </section>
  );
}

export function WalletFiltersSheet({
  channelOptions,
  draftFilters,
  onApply,
  onClose,
  onReset,
  open,
  setDraftFilters,
  statusOptions,
}: WalletFiltersSheetProps) {
  function updateDraftFilters(updates: Partial<WalletViewFilters>) {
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
            <SheetTitle>Filter Transactions</SheetTitle>
            <SheetDescription>
              Adjust the history table filters for the selected wallet.
            </SheetDescription>
          </SheetHeader>
          <SheetBody className="space-y-5">
            <PanelSection title="Filters">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Channel
                  </p>
                  <Select
                    onValueChange={(value) => {
                      updateDraftFilters({
                        channel: value && value !== "Any Channel" ? value : "",
                      });
                    }}
                    value={draftFilters.channel || "Any Channel"}
                  >
                    <SelectTrigger className="w-full bg-background" size="sm">
                      <SelectValue placeholder="Channel" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Any Channel">Any Channel</SelectItem>
                      {channelOptions.map((channel) => (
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
                        status: value as WalletViewStatus,
                      });
                    }}
                    value={draftFilters.status}
                  >
                    <SelectTrigger className="w-full bg-background" size="sm">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Any Status">Any Status</SelectItem>
                      {statusOptions.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </PanelSection>

            <PanelSection title="Search">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Transaction ID
                  </p>
                  <Input
                    className="bg-background"
                    onChange={(event) => {
                      updateDraftFilters({ id: event.target.value });
                    }}
                    placeholder="Exact transaction ID"
                    size="sm"
                    value={draftFilters.id}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Reference
                  </p>
                  <Input
                    className="bg-background"
                    onChange={(event) => {
                      updateDraftFilters({ reference: event.target.value });
                    }}
                    placeholder="Reference value"
                    size="sm"
                    value={draftFilters.reference}
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    MSISDN
                  </p>
                  <Input
                    className="bg-background"
                    onChange={(event) => {
                      updateDraftFilters({ msisdn: event.target.value });
                    }}
                    placeholder="Recipient or sender ID"
                    size="sm"
                    value={draftFilters.msisdn}
                  />
                </div>
              </div>
            </PanelSection>

            <PanelSection title="Date">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Filter Type
                  </p>
                  <Select
                    onValueChange={(value) => {
                      updateDraftFilters({
                        dateFilterMode: value as DateFilterMode,
                        startDate: null,
                        endDate: null,
                      });
                    }}
                    value={draftFilters.dateFilterMode}
                  >
                    <SelectTrigger className="w-full bg-background" size="sm">
                      <SelectValue placeholder="Filter type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="on">On</SelectItem>
                      <SelectItem value="between">Between</SelectItem>
                      <SelectItem value="before">Before</SelectItem>
                      <SelectItem value="after">After</SelectItem>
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
                          startDate: value,
                          endDate: value,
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
                      Date
                    </p>
                    <Input
                      className="bg-background"
                      onChange={(event) => {
                        updateDraftFilters({
                          startDate: null,
                          endDate: event.target.value || null,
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
                      Date
                    </p>
                    <Input
                      className="bg-background"
                      onChange={(event) => {
                        updateDraftFilters({
                          startDate: event.target.value || null,
                          endDate: null,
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
