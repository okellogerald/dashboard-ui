import type { ReactNode } from "react";
import { PanelSection } from "@/shared/components/ui/panel-section";

export interface DetailItem {
  label: string;
  value: ReactNode;
}

export interface DetailSectionProps {
  items: DetailItem[];
  title?: string;
}

/** A consistently aligned label/value section for flow detail sheets. */
export function DetailSection({ items, title = "Details" }: DetailSectionProps) {
  return (
    <PanelSection title={title}>
      <dl>
        {items.map((item) => (
          <div className="flex items-start justify-between gap-4 py-1.5" key={item.label}>
            <dt className="shrink-0 text-left text-xs font-normal text-muted-foreground">
              {item.label}
            </dt>
            <dd className="flex min-w-0 flex-1 justify-end text-right text-xs font-medium text-foreground">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </PanelSection>
  );
}
