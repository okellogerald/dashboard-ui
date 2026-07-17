"use client";

import { SETTLEMENT_STATUS, type Wallet } from "@temboplus/tembo-dashboard";
import type * as React from "react";
import type { SettlementFilterState } from "@/domains/settlement/filters";
import { AmountInput } from "@/shared/components/ui/amount-input";
import { Button } from "@/shared/components/ui/button";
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
import { WalletSelect } from "@/shared/components/wallet-select";

const ANY_STATUS = "Any Status";

type SettlementsFiltersSheetProps = {
  draftFilters: SettlementFilterState;
  onApply: () => void;
  onClose: () => void;
  onReset: () => void;
  open: boolean;
  setDraftFilters: React.Dispatch<React.SetStateAction<SettlementFilterState>>;
  wallets: Wallet[];
};

export function SettlementsFiltersSheet({
  draftFilters,
  onApply,
  onClose,
  onReset,
  open,
  setDraftFilters,
  wallets,
}: SettlementsFiltersSheetProps) {
  function updateDraftFilters(updates: Partial<SettlementFilterState>) {
    setDraftFilters((current) => ({ ...current, ...updates }));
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
      <SheetContent className="sm:max-w-[24rem]" side="right">
        <SheetHeader>
          <SheetTitle>Filter Settlements</SheetTitle>
        </SheetHeader>
        <SheetBody className="space-y-5">
          <PanelSection title="Source Wallet">
            <WalletSelect
              allowAll
              aria-label="Filter settlements by source wallet"
              className="w-full"
              onChange={(accountNo) => {
                updateDraftFilters({ accountNo });
              }}
              value={draftFilters.accountNo}
              wallets={wallets}
            />
          </PanelSection>

          <PanelSection title="Amount">
            <AmountInput
              className="bg-background"
              onValueChange={(value) => {
                updateDraftFilters({ amount: value });
              }}
              size="sm"
              value={draftFilters.amount}
            />
          </PanelSection>

          <PanelSection title="Status">
            <Select
              onValueChange={(value) => {
                updateDraftFilters({
                  status: value === ANY_STATUS ? null : (value as SETTLEMENT_STATUS),
                });
              }}
              value={draftFilters.status ?? ANY_STATUS}
            >
              <SelectTrigger className="w-full bg-background" size="sm">
                <SelectValue placeholder="status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY_STATUS}>Any Status</SelectItem>
                {Object.values(SETTLEMENT_STATUS).map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </PanelSection>
        </SheetBody>
        <SheetFooter>
          <Button onClick={onReset} variant="ghost">
            Reset
          </Button>
          <Button onClick={onApply}>Apply filters</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
