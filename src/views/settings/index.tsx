"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import type * as React from "react";
import { useState } from "react";
import { AuthQueries } from "@/domains/auth/queries";
import { useChangePassword } from "@/flows/change-password";
import { PageTopbar } from "@/shared/components/page-topbar";
import { Avatar, AvatarFallback } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { useTimezone } from "@/shared/lib/date/timezone";
import { getInitials } from "@/shared/lib/formatters";
import { ThemePicker } from "./components/theme-picker";
import { TimezoneDialog, timezoneLabel } from "./components/timezone-dialog";

function formatRole(role: string) {
  return role
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function SettingsView() {
  const router = useRouter();
  const [timezone, setTimezone] = useTimezone();
  const [tzDialogOpen, setTzDialogOpen] = useState(false);
  const changePassword = useChangePassword();
  const sessionQuery = AuthQueries.useFetchSession();
  const logoutAction = AuthQueries.useLogout();
  const user = sessionQuery.data;
  const displayName = user?.getDisplayName() ?? "User";

  async function handleSignOut() {
    try {
      await logoutAction.mutateAsync();
      router.replace("/login");
      router.refresh();
    } catch {}
  }

  async function handleChangePassword() {
    const result = await changePassword.start();

    if (result?.changed) {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <>
      <PageTopbar meta={<span>Account and appearance preferences</span>} title="Settings" />
      <div className="flex flex-1 flex-col overflow-visible p-4">
        <Card className="shadow-[var(--card-glow)]">
          <CardContent className="p-0">
            {/* Account */}
            <div className="px-5">
              <div className="flex items-center gap-4 py-5">
                <Avatar className="size-12">
                  <AvatarFallback className="text-sm font-medium">
                    {getInitials(displayName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
                    {user?.role ? <Badge variant="secondary">{formatRole(user.role)}</Badge> : null}
                  </div>
                  {user?.email ? (
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  ) : null}
                </div>
              </div>

              <div className="divide-y divide-border border-t border-border">
                <SettingsRow helper="Update the password you use to sign in" label="Password">
                  <Button
                    className="w-full sm:w-auto"
                    onClick={() => {
                      void handleChangePassword();
                    }}
                    size="sm"
                    variant="outline"
                  >
                    Change password
                  </Button>
                </SettingsRow>
                <SettingsRow helper="End your session on this device" label="Sign out">
                  <Button
                    disabled={logoutAction.isPending}
                    onClick={() => {
                      void handleSignOut();
                    }}
                    size="sm"
                    variant="destructive"
                  >
                    <LogOut className="size-4" />
                    {logoutAction.isPending ? "Signing out…" : "Sign out"}
                  </Button>
                </SettingsRow>
              </div>
            </div>

            {/* Preferences */}
            <div className="divide-y divide-border border-t border-border px-5">
              <SettingsRow
                helper="Controls how dates and times appear across the app"
                label="Timezone"
              >
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-foreground">
                    {timezoneLabel(timezone)}
                  </span>
                  <Button onClick={() => setTzDialogOpen(true)} size="sm" variant="outline">
                    Change
                  </Button>
                </div>
              </SettingsRow>
              <SettingsRow label="Theme">
                <ThemePicker />
              </SettingsRow>
            </div>
          </CardContent>
        </Card>
      </div>

      <TimezoneDialog
        onOpenChange={setTzDialogOpen}
        onSave={setTimezone}
        open={tzDialogOpen}
        value={timezone}
      />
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
