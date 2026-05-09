import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

import { Providers } from "@/shared/providers/app-providers";
import {
  DARK_THEME_FAVICON,
  LIGHT_THEME_FAVICON,
} from "@/shared/lib/favicon";
import "@/shared/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: "TemboPlus Dashboard",
    template: "%s",
  },
  description: "TemboPlus merchant wallet operations dashboard",
  icons: {
    icon: [
      {
        media: "(prefers-color-scheme: light)",
        type: "image/svg+xml",
        url: LIGHT_THEME_FAVICON,
      },
      {
        media: "(prefers-color-scheme: dark)",
        type: "image/svg+xml",
        url: DARK_THEME_FAVICON,
      },
    ],
    shortcut: [
      {
        media: "(prefers-color-scheme: light)",
        type: "image/svg+xml",
        url: LIGHT_THEME_FAVICON,
      },
      {
        media: "(prefers-color-scheme: dark)",
        type: "image/svg+xml",
        url: DARK_THEME_FAVICON,
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className={`${GeistSans.className} min-h-full bg-background text-foreground`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
