"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { type ReactNode, Suspense, useEffect } from "react";

import { AuthQueries } from "@/domains/auth/queries";

import { identify, pageView } from "../index";
import { clientAnalytics, clientReactAdapter } from "./routing";

export function TelemetryProvider({ children }: { children: ReactNode }) {
  if (!clientAnalytics) return <>{children}</>;
  const analyticsEnabled = clientAnalytics.isEnabled();

  const inner = (
    <>
      {analyticsEnabled ? (
        <Suspense fallback={null}>
          <PageviewCapture />
          <IdentityCapture />
        </Suspense>
      ) : null}
      {children}
    </>
  );

  if (clientReactAdapter) {
    const Adapter = clientReactAdapter.Provider;
    return <Adapter>{inner}</Adapter>;
  }

  return inner;
}

function PageviewCapture() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  useEffect(() => {
    pageView(window.location.href, { pathname, search });
  }, [pathname, search]);

  return null;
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
