"use client";

import { PostHogProvider } from "@posthog/react";
import posthog from "posthog-js";
import type { ReactNode } from "react";

import type { ClientReactAdapter } from "../../../types";
import { isPostHogClientEnabled } from "./runtime";

export const postHogReactAdapter: ClientReactAdapter = {
  Provider({ children }: { children: ReactNode }) {
    if (!isPostHogClientEnabled()) return <>{children}</>;
    return <PostHogProvider client={posthog}>{children}</PostHogProvider>;
  },
};
