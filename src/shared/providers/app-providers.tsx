"use client";

import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { ThemeProvider } from "next-themes";
import * as React from "react";
import { toast } from "sonner";
import { AuthClient } from "@/domains/auth/client";
import { FlowProvider } from "@/flows";
import { reset as resetTelemetry, TelemetryProvider } from "@/processes/telemetry";
import { Toaster } from "@/shared/components/ui/sonner";
import { makeQueryClient } from "@/shared/lib/query-client";
import { useIdleTimeout } from "@/shared/lib/use-idle-timeout";
import { ThemeFaviconSync } from "@/shared/providers/theme-favicon-sync";

function IdleTimeoutGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const isLoginPage = pathname === "/login";

  useIdleTimeout(
    React.useCallback(() => {
      if (isLoginPage) {
        return;
      }

      void AuthClient.logout()
        .catch(() => {})
        .finally(() => {
          resetTelemetry();
          queryClient.clear();
          toast.info("You have been logged out due to inactivity.");
          window.location.href = "/login";
        });
    }, [isLoginPage, queryClient]),
  );

  return children;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(makeQueryClient);

  return (
    <ThemeProvider attribute="class" defaultTheme="system" disableTransitionOnChange enableSystem>
      <ThemeFaviconSync />
      <QueryClientProvider client={queryClient}>
        <TelemetryProvider>
          <FlowProvider>
            <IdleTimeoutGuard>{children}</IdleTimeoutGuard>
          </FlowProvider>
        </TelemetryProvider>
        <Toaster closeButton position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
