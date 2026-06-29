"use client";

import type { Properties as PostHogProperties } from "posthog-js";
import posthog from "posthog-js";

import type {
  ClientAnalyticsProvider,
  ClientErrorTrackingProvider,
  ClientSessionReplayProvider,
  Properties,
} from "../../../types";
import { initPostHogClient, runPostHogClient } from "./runtime";

export { postHogReactAdapter } from "./react-adapter";

export const postHogAnalytics: ClientAnalyticsProvider = {
  init() {
    initPostHogClient();
  },
  track(event, properties) {
    runPostHogClient(() => {
      posthog.capture(event, properties as PostHogProperties);
    });
  },
  pageView(url, properties) {
    runPostHogClient(() => {
      posthog.capture("$pageview", {
        $current_url: url,
        ...(properties ?? {}),
      } as PostHogProperties);
    });
  },
  identify(distinctId, traits) {
    runPostHogClient(() => {
      posthog.identify(distinctId, traits as PostHogProperties);
    });
  },
  setGroup(type, key, properties) {
    runPostHogClient(() => {
      posthog.group(type, key, properties as PostHogProperties);
    });
  },
  reset() {
    runPostHogClient(() => {
      posthog.reset();
    });
  },
};

export const postHogErrorTracking: ClientErrorTrackingProvider = {
  captureError(error: unknown, context?: Properties) {
    runPostHogClient(() => {
      posthog.captureException(error, context as PostHogProperties);
    });
  },
};

export const postHogSessionReplay: ClientSessionReplayProvider = {
  providerName: "posthog",
};
