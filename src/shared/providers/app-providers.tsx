"use client";

import * as React from "react";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { usePathname } from "next/navigation";
import { toast } from "sonner";

import { Toaster } from "@/shared/components/ui/sonner";
import { FlowProvider } from "@/flows";
import { makeQueryClient } from "@/shared/lib/query-client";
import { useIdleTimeout } from "@/shared/lib/use-idle-timeout";
import { AuthClient } from "@/domains/auth/client";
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
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      disableTransitionOnChange
      enableSystem
    >
      <ThemeFaviconSync />
      <QueryClientProvider client={queryClient}>
        <FlowProvider>
          <IdleTimeoutGuard>
            {children}
          </IdleTimeoutGuard>
        </FlowProvider>
        <Toaster closeButton position="top-right" />
      </QueryClientProvider>
    </ThemeProvider>
  );
}
