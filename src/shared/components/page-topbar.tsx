import type * as React from "react";

/**
 * Standard page header for dashboard pages. Every page renders this
 * above a `p-4` content wrapper holding a `shadow-[var(--card-glow)]` card,
 * so titles, metadata, and actions sit at the same position and scale on
 * every screen.
 *
 * - `title` — page or record name, rendered at a consistent size.
 * - `titleAccessory` — small inline element after the title (info icon,
 *   type badge). Informational drawer triggers belong here, not in actions.
 * - `meta` — one short line under the title (counts, balance).
 * - `actions` — right-aligned buttons that start task flows.
 */
export function PageTopbar({
  actions,
  meta,
  title,
  titleAccessory,
}: {
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  title: React.ReactNode;
  titleAccessory?: React.ReactNode;
}) {
  return (
    <header className="py-3 lg:h-[var(--dashboard-header-height)] lg:py-0">
      <div className="flex min-h-14 items-center gap-4 px-4 sm:px-6 lg:h-full lg:items-start lg:pt-[var(--dashboard-header-content-top)]">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-1.5">
            <h1 className="truncate text-lg font-medium text-foreground">{title}</h1>
            {titleAccessory}
          </div>
          {meta ? (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">{meta}</div>
          ) : null}
        </div>

        {actions ? <div className="ml-auto flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
