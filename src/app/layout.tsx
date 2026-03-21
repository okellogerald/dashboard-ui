import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";

import { Providers } from "@/app/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TemboPlus Dashboard",
    template: "%s",
  },
  description: "TemboPlus merchant wallet operations dashboard",
  icons: {
    icon: [{ type: "image/svg+xml", url: "/favicon.svg" }],
    shortcut: ["/favicon.svg"],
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
      className={`h-full antialiased ${GeistSans.variable}`}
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
