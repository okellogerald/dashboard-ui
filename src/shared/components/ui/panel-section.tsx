import * as React from "react";

import { cn } from "@/shared/lib/utils";

type PanelSectionProps = {
  children: React.ReactNode;
  className?: string;
  title: string;
};

export function PanelSection({
  children,
  className,
  title,
}: PanelSectionProps) {
  return (
    <section className={cn("mb-8 space-y-3", className)}>
      <h3 className="text-xs font-medium tracking-wider text-muted-foreground">
        {title.toUpperCase()}
      </h3>
      {children}
    </section>
  );
}
