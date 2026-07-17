"use client";

import type { Wallet } from "@temboplus/tembo-dashboard";
import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { cn } from "@/shared/lib/utils";

const ALL_VALUE = "__all__";

type WalletSelectProps = {
  "aria-label"?: string;
  allLabel?: string;
  /** When true, an "All Wallets" option is offered and `null` means all. */
  allowAll?: boolean;
  className?: string;
  onChange: (value: string | null) => void;
  placeholder?: string;
  /** Selected wallet value (per `valueBy`), or null for the "all"/unset state. */
  value: string | null;
  /** Which wallet field the value maps to. Defaults to `accountNo`. */
  valueBy?: "accountNo" | "id";
  wallets: Wallet[];
};

/**
 * Wallet picker used as a filter. Width flexes to the selected name; both the
 * trigger and menu show the human-readable account name (never the raw value or
 * the "all" sentinel), and the selected value uses the normal foreground color
 * so a pre-selected "All Wallets" reads as active.
 */
export function WalletSelect({
  "aria-label": ariaLabel = "Filter by wallet",
  allLabel = "All Wallets",
  allowAll = false,
  className,
  onChange,
  placeholder = "Select Wallet",
  value,
  valueBy = "accountNo",
  wallets,
}: WalletSelectProps) {
  // `items` maps each value to its label so the trigger renders the account
  // name (not the raw value) and the "all" sentinel never leaks to the UI.
  const items = React.useMemo(() => {
    const map: Record<string, React.ReactNode> = {};
    if (allowAll) {
      map[ALL_VALUE] = allLabel;
    }
    for (const wallet of wallets) {
      map[wallet[valueBy]] = wallet.accountName;
    }
    return map;
  }, [wallets, valueBy, allowAll, allLabel]);

  return (
    <Select
      items={items}
      onValueChange={(next) => {
        onChange(next === ALL_VALUE ? null : (next as string));
      }}
      value={value ?? (allowAll ? ALL_VALUE : "")}
    >
      <SelectTrigger
        aria-label={ariaLabel}
        className={cn(
          "w-fit border-transparent bg-background text-[0.8rem] text-foreground hover:bg-muted dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
          className,
        )}
        size="sm"
      >
        <SelectValue className="block truncate" placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent align="start" alignItemWithTrigger={false} className="min-w-96 max-w-[24rem]">
        {allowAll ? (
          <SelectItem className="h-auto min-h-7 items-start py-1.5" value={ALL_VALUE}>
            {allLabel}
          </SelectItem>
        ) : null}
        {wallets.map((wallet) => (
          <SelectItem
            className="h-auto min-h-7 items-start py-1.5 [&>span:first-child]:whitespace-normal"
            key={wallet[valueBy]}
            value={wallet[valueBy]}
          >
            {wallet.accountName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
