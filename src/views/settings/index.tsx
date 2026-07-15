"use client";

import Link from "next/link";
import type * as React from "react";
import { useState } from "react";
import { PageTopbar } from "@/shared/components/page-topbar";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { useTimezone } from "@/shared/lib/date/timezone";
import { cn } from "@/shared/lib/utils";
import { ThemePicker } from "./components/theme-picker";
import { TimezoneDialog, timezoneLabel } from "./components/timezone-dialog";

export function SettingsView() {
  const [timezone, setTimezone] = useTimezone();
  const [tzDialogOpen, setTzDialogOpen] = useState(false);

  return (
    <>
      <PageTopbar meta={<span>Account and appearance preferences</span>} title="Settings" />
      <section className="flex min-h-0 flex-1 flex-col gap-6 p-4">
        <Card className="py-0 shadow-[var(--card-glow)]">
          <CardContent className="divide-y divide-border px-5 py-0">
            <SettingsRow label="Password">
              <Link
                className={cn(
                  buttonVariants({ size: "sm", variant: "outline" }),
                  "w-full sm:w-auto",
                )}
                href="/reset-password"
              >
                Change password
              </Link>
            </SettingsRow>
            <SettingsRow
              label="Timezone"
              helper="Controls how dates and times appear across the app"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-foreground">
                  {timezoneLabel(timezone)}
                </span>
                <Button variant="outline" size="sm" onClick={() => setTzDialogOpen(true)}>
                  Change
                </Button>
              </div>
            </SettingsRow>
            <SettingsRow label="Theme">
              <ThemePicker />
            </SettingsRow>
          </CardContent>
        </Card>

        <TimezoneDialog
          open={tzDialogOpen}
          onOpenChange={setTzDialogOpen}
          value={timezone}
          onSave={setTimezone}
        />
      </section>
    </>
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
