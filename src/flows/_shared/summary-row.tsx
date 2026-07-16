import type { ReactNode } from "react";

export interface SummaryRowProps {
  label: string;
  children: ReactNode;
}

/**
 * A left-aligned label/value row with a fixed-width label, used by the download
 * flow "scope" summaries. Typography matches the detail sheets (label muted
 * text-xs, value foreground text-xs, weight 500); only the alignment differs
 * from {@link DetailSection} (left-aligned value vs right-aligned). Render rows
 * inside a `<dl>`.
 */
export function SummaryRow({ label, children }: SummaryRowProps) {
  return (
    <div className="flex items-center gap-4 py-1.5">
      <dt className="w-36 shrink-0 text-xs font-normal text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-center gap-2 text-xs font-medium text-foreground">
        {children}
      </dd>
    </div>
  );
}
