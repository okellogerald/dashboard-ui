"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import * as React from "react";

import { Field, FieldLabel } from "@/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/shared/components/ui/radio-group";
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
 * Radio-button theme selector wired to next-themes.
 *
 * The active state defaults to "system" pre-mount to avoid a hydration
 * mismatch — `useTheme()` returns undefined on the server.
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
    <RadioGroup
      aria-label="Theme"
      className={cn("flex flex-row flex-wrap items-center gap-x-6 gap-y-2", className)}
      onValueChange={(value) => setTheme(value as ThemeOption)}
      value={current}
    >
      {OPTIONS.map((opt) => {
        const Icon = opt.icon;
        return (
          <Field className="w-auto" key={opt.value} orientation="horizontal">
            <RadioGroupItem id={`theme-${opt.value}`} value={opt.value} />
            <FieldLabel
              className="flex cursor-pointer items-center gap-1.5 font-normal"
              htmlFor={`theme-${opt.value}`}
            >
              <Icon className="size-4 text-muted-foreground" />
              {opt.label}
            </FieldLabel>
          </Field>
        );
      })}
    </RadioGroup>
  );
}
