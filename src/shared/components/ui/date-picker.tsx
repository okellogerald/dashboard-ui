"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";

import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { cn } from "@/shared/lib/utils";

type DatePickerVariant = "outline" | "ghost";

function triggerClassName(variant: DatePickerVariant) {
  return cn(
    "w-full justify-start font-medium",
    variant === "ghost" && "bg-background text-foreground",
  );
}

type DatePickerProps = {
  className?: string;
  id?: string;
  max?: Date;
  min?: Date;
  onValueChange: (date: Date | undefined) => void;
  placeholder?: string;
  value: Date | undefined;
  variant?: DatePickerVariant;
};

export function DatePicker({
  className,
  id,
  max,
  min,
  onValueChange,
  placeholder = "Pick a date",
  value,
  variant = "ghost",
}: DatePickerProps) {
  const disabled = React.useMemo(() => {
    if (!min && !max) return undefined;
    return (date: Date) => {
      if (min && date < min) return true;
      if (max && date > max) return true;
      return false;
    };
  }, [min, max]);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            id={id}
            size="sm"
            variant={variant}
            className={cn(triggerClassName(variant), className)}
          >
            <CalendarIcon className="size-4" />
            {value ? format(value, "LLL dd, y") : <span>{placeholder}</span>}
          </Button>
        }
      />
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          defaultMonth={value}
          selected={value}
          onSelect={onValueChange}
          disabled={disabled}
        />
      </PopoverContent>
    </Popover>
  );
}

type DateRangePickerProps = {
  className?: string;
  helperText?: string;
  id?: string;
  max?: number;
  onValueChange: (range: DateRange | undefined) => void;
  placeholder?: string;
  value: DateRange | undefined;
  variant?: DatePickerVariant;
};

export function DateRangePicker({
  className,
  helperText,
  id,
  max,
  onValueChange,
  placeholder = "Pick date range",
  value,
  variant = "ghost",
}: DateRangePickerProps) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            id={id}
            size="sm"
            variant={variant}
            className={cn(triggerClassName(variant), className)}
          >
            <CalendarIcon className="size-4" />
            {value?.from ? (
              value.to ? (
                <>
                  {format(value.from, "LLL dd, y")} -{" "}
                  {format(value.to, "LLL dd, y")}
                </>
              ) : (
                format(value.from, "LLL dd, y")
              )
            ) : (
              <span>{placeholder}</span>
            )}
          </Button>
        }
      />
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          defaultMonth={value?.from}
          selected={value}
          onSelect={onValueChange}
          numberOfMonths={2}
          max={max}
          excludeDisabled
        />
        {helperText ? (
          <p className="border-t px-3 py-2 text-xs text-muted-foreground">
            {helperText}
          </p>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}
