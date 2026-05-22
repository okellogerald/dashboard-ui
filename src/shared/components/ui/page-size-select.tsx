"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";

export const PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const;

type PageSizeSelectProps = {
  className?: string;
  onValueChange: (limit: number) => void;
  options?: readonly number[];
  value: number;
};

export function PageSizeSelect({
  className,
  onValueChange,
  options = PAGE_SIZE_OPTIONS,
  value,
}: PageSizeSelectProps) {
  return (
    <Select
      onValueChange={(next) => {
        onValueChange(Number(next));
      }}
      value={String(value)}
    >
      <SelectTrigger
        aria-label="Rows per page"
        className={className}
        size="sm"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start" alignItemWithTrigger={false}>
        {options.map((option) => (
          <SelectItem key={option} value={String(option)}>
            {option} / page
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
