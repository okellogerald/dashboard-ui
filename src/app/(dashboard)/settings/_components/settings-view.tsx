"use client";

import { useTimezone } from "@/shared/lib/timezone";

import { TimezonePicker } from "./timezone-picker";

export function SettingsView() {
  const [timezone, setTimezone] = useTimezone();

  return (
    <section className="flex flex-col gap-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-medium text-foreground">Settings</h1>
      </header>

      <div className="flex flex-col gap-8 rounded-2xl bg-card p-5 shadow-card-glow">
        <SettingsGroup title="Preferences">
          <SettingsRow
            label="Timezone"
            helper="Drives how dates and times are rendered across the dashboard, and is forwarded to downloaded reports."
          >
            <TimezonePicker
              className="w-full sm:w-80"
              value={timezone}
              onChange={setTimezone}
            />
          </SettingsRow>
        </SettingsGroup>
      </div>
    </section>
  );
}

function SettingsGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted-foreground">{title}</h2>
      <div className="flex flex-col divide-y divide-border">{children}</div>
    </div>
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
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
      <div className="flex flex-col gap-1 sm:max-w-md">
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground">
          {label}
        </div>
        {helper ? (
          <p className="text-xs text-muted-foreground">{helper}</p>
        ) : null}
      </div>
      <div className="flex flex-shrink-0 sm:items-start">{children}</div>
    </div>
  );
}
