import type * as React from "react";
import { formatCurrencyWithCode } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";

type AmountValueProps = {
  amount: number | null | undefined;
  className?: string;
  currency: string;
  placeholder?: React.ReactNode;
};

export function AmountValue({ amount, className, currency, placeholder = "—" }: AmountValueProps) {
  if (amount === null || amount === undefined) {
    return <span className={cn("font-medium", className)}>{placeholder}</span>;
  }

  return (
    <span className={cn("font-medium", className)}>{formatCurrencyWithCode(amount, currency)}</span>
  );
}
