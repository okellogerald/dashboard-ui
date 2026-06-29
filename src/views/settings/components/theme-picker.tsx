"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import * as React from "react";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

type ThemeOption = "light" | "dark" | "system";

const OPTIONS: ReadonlyArray<{
  value: ThemeOption;
  label: string;
  icon: typeof Sun;
}> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

/**
 * Three-option segmented control wired to next-themes.
 *
 * The active state defaults to "system" pre-mount to avoid a hydration
 * mismatch — `useTheme()` returns undefined on the server. Users who
 * have explicitly chosen a non-system theme will see a brief flicker
 * as the active pill snaps into place; acceptable trade vs. layout
 * shift from rendering a placeholder.
 */
export function ThemePicker({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const current: ThemeOption = mounted
    ? ((theme as ThemeOption | undefined) ?? "system")
    : "system";

  return (
    <div
      aria-label="Theme"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-[var(--radius)] border border-border bg-card p-0.5",
        className,
      )}
      role="radiogroup"
    >
      {OPTIONS.map((opt) => {
        const active = current === opt.value;
        const Icon = opt.icon;
        return (
          <Button
            aria-checked={active}
            className={cn(
              "h-7 gap-1.5 rounded-[calc(var(--radius)-4px)] px-2.5 shadow-none",
              active
                ? "bg-secondary text-foreground hover:bg-secondary"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
            key={opt.value}
            onClick={() => setTheme(opt.value)}
            role="radio"
            size="sm"
            title={opt.label}
            type="button"
            variant="ghost"
          >
            <Icon className="size-3.5" />
            <span>{opt.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
