"use client";

import * as React from "react";
import { useTheme } from "next-themes";

import {
  DARK_THEME_FAVICON,
  LIGHT_THEME_FAVICON,
} from "@/shared/lib/favicon";

function ensureFaviconLink(rel: "icon" | "shortcut icon") {
  let link = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);

  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", rel);
    document.head.appendChild(link);
  }

  return link;
}

function syncFavicon(href: string) {
  const iconLinks = [
    ensureFaviconLink("icon"),
    ensureFaviconLink("shortcut icon"),
  ];

  iconLinks.forEach((link) => {
    link.href = href;
    link.type = "image/svg+xml";
    link.removeAttribute("media");
  });

  iconLinks[0].sizes = "any";
}

export function ThemeFaviconSync() {
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    if (!resolvedTheme) {
      return;
    }

    syncFavicon(
      resolvedTheme === "dark" ? DARK_THEME_FAVICON : LIGHT_THEME_FAVICON,
    );
  }, [resolvedTheme]);

  return null;
}
