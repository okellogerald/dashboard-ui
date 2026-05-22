"use client";

import * as React from "react";

import { Input } from "@/shared/components/ui/input";

function formatThousands(digits: string) {
  if (!digits) return "";
  // Strip leading zeros via Number(); empty `digits` already handled above.
  return Number(digits).toLocaleString("en-US");
}

type AmountInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "inputMode" | "onChange" | "type" | "value"
> & {
  onValueChange: (digits: string) => void;
  /** Stored digits-only string (e.g. "1234567"). */
  value: string;
};

export function AmountInput({
  onValueChange,
  value,
  ...props
}: AmountInputProps) {
  return (
    <Input
      {...props}
      inputMode="numeric"
      onChange={(event) => {
        const digits = event.target.value.replace(/[^0-9]/g, "");
        onValueChange(digits);
      }}
      type="text"
      value={formatThousands(value)}
    />
  );
}
