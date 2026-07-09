"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect } from "react";

import { AuthQueries } from "@/domains/auth/queries";

import { identify } from "../index";
import { clientTelemetry } from "./routing";

/**
 * Ties the PostHog session (replays, pageviews) to the signed-in user.
 * Pageviews themselves are captured automatically by the SDK — no manual
 * capture here.
 */
export function TelemetryProvider({ children }: { children: ReactNode }) {
  if (!clientTelemetry?.isEnabled()) return <>{children}</>;

  return (
    <>
      <IdentityCapture />
      {children}
    </>
  );
}

function IdentityCapture() {
  const pathname = usePathname();
  const enabled = !pathname.startsWith("/login");
  const { data: user } = AuthQueries.useFetchSession({ enabled });

  useEffect(() => {
    if (!enabled || !user) return;

    identify(user.identity, {
      email: user.email,
      name: user.name,
    });
  }, [enabled, user]);

  return null;
}
