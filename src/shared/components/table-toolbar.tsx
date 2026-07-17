import type * as React from "react";
import { CardHeader } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";

type TableToolbarProps = Omit<React.ComponentProps<typeof CardHeader>, "children"> & {
  actions: React.ReactNode;
  controls: React.ReactNode;
};

/** Separates data-selection controls from actions performed on the displayed data. */
export function TableToolbar({ actions, className, controls, ...props }: TableToolbarProps) {
  return (
    <CardHeader
      aria-label="Table controls"
      className={cn(
        "flex shrink-0 flex-row flex-wrap items-center justify-between gap-3",
        className,
      )}
      role="toolbar"
      {...props}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2">{controls}</div>
      <div className="ml-auto flex flex-wrap items-center justify-end gap-2">{actions}</div>
    </CardHeader>
  );
}
