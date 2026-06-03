"use client";

import Link from "next/link";
import type * as React from "react";

import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { useTimezone } from "@/shared/lib/timezone";
import { cn } from "@/shared/lib/utils";

import { ThemePicker } from "./theme-picker";
import { TimezonePicker } from "./timezone-picker";

export function SettingsView() {
  const [timezone, setTimezone] = useTimezone();

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-6 p-4 sm:p-6">
      <h1 className="text-xl font-medium text-foreground">Settings</h1>

      <Card className="py-0 shadow-[0_0_40px_8px_rgba(15,23,42,0.07)]">
        <CardContent className="divide-y divide-border px-5 py-0">
          <SettingsRow label="Password">
            <Link
              className={cn(buttonVariants({ size: "sm", variant: "outline" }), "w-full sm:w-auto")}
              href="/reset-password"
            >
              Change password
            </Link>
          </SettingsRow>
          <SettingsRow
            label="Timezone"
            helper="Applied to dates and times across the dashboard and reports"
          >
            <TimezonePicker className="w-full sm:w-80" value={timezone} onChange={setTimezone} />
          </SettingsRow>
          <SettingsRow label="Theme">
            <ThemePicker />
          </SettingsRow>
        </CardContent>
      </Card>
    </section>
  );
}

function SettingsRow({
  label,
  helper,
  children,
}: {
  label: React.ReactNode;
  helper?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="text-sm font-medium text-foreground">{label}</div>
        {helper ? <p className="text-xs text-muted-foreground">{helper}</p> : null}
      </div>
      <div className="flex shrink-0 sm:items-center">{children}</div>
    </div>
  );
}
