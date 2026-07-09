"use client";

/**
 * PostHog client provider — implements the capability interface from
 * `../../../types.ts` by delegating to `posthog-js`. Only files in this
 * folder import the PostHog SDK.
 */

import type { Properties as PostHogProperties } from "posthog-js";
import posthog from "posthog-js";

import type { ClientTelemetryProvider } from "../../../types";
import { initPostHogClient, isPostHogClientEnabled, runPostHogClient } from "./runtime";

export const postHogTelemetry: ClientTelemetryProvider = {
  init() {
    initPostHogClient();
  },
  isEnabled() {
    return isPostHogClientEnabled();
  },
  identify(distinctId, traits) {
    runPostHogClient(() => {
      posthog.identify(distinctId, traits as PostHogProperties);
    });
  },
  reset() {
    runPostHogClient(() => {
      posthog.reset();
    });
  },
};
