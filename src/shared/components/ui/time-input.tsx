"use client";

import type * as React from "react";

import { Input } from "@/shared/components/ui/input";
import { cn } from "@/shared/lib/utils";

const HH_MM_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTimeString(value: string | null | undefined): value is string {
  return typeof value === "string" && HH_MM_PATTERN.test(value);
}

/**
 * Lightweight HH:MM input. Type=text rather than type=time because
 * native time pickers vary across browsers in ways that don't compose
 * with the surrounding sheet UI, and we only need 24h wall-clock
 * minutes (not seconds, not AM/PM toggles).
 *
 * Validation is shape-only on each keystroke; the consumer decides what
 * to do with malformed input (typically: leave previous filter applied).
 */
export function TimeInput({
  value,
  onChange,
  className,
  size = "sm",
  ...rest
}: Omit<React.ComponentProps<typeof Input>, "value" | "onChange" | "type" | "size"> & {
  value: string;
  onChange: (next: string) => void;
  size?: "sm" | "default" | "lg";
}) {
  return (
    <Input
      aria-invalid={value.length > 0 && !HH_MM_PATTERN.test(value) ? true : undefined}
      className={cn("w-24 tabular-nums", className)}
      inputMode="numeric"
      maxLength={5}
      onChange={(event) => onChange(event.target.value)}
      placeholder="HH:MM"
      size={size}
      type="text"
      value={value}
      {...rest}
    />
  );
}
