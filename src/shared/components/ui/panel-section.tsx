import * as React from "react";

import { cn } from "@/shared/lib/utils";

type PanelSectionProps = {
  children: React.ReactNode;
  className?: string;
  /** Optional one-line helper that sits under the title. Keep it short. */
  description?: string;
  title: string;
  /** Optional right-aligned slot for per-section actions (e.g. a Reset button). */
  trailing?: React.ReactNode;
};

export function PanelSection({
  children,
  className,
  description,
  title,
  trailing,
}: PanelSectionProps) {
  return (
    <section
      className={cn(
        "space-y-3 border-b border-border py-6 first:pt-0 last:border-b-0 last:pb-0",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-xs font-medium tracking-wider text-muted-foreground">
            {title.toUpperCase()}
          </h3>
          {description ? (
            <p className="text-xs text-muted-foreground/80">{description}</p>
          ) : null}
        </div>
        {trailing}
      </div>
      {children}
    </section>
  );
}
