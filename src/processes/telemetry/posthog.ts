"use client";

/**
 * The only file that imports the PostHog SDK. App code never calls this
 * directly — it goes through the facade in `./index.ts`, which wraps every
 * call in `safe(...)`.
 */

import type { Properties as PostHogProperties } from "posthog-js";
import posthog from "posthog-js";

import { clientEnv } from "@/shared/lib/client-env";

import { maskPasswordInput } from "./privacy";

const POSTHOG_PROXY_PATH = "/_telemetry/posthog/ingest";
const POSTHOG_UI_HOST = "https://eu.posthog.com";

let postHogUnavailable = false;

// Everything we send (session replays, default pageviews) is production-only:
// dev sessions would drown the real ones. A missing token also disables the
// whole client.
export function isEnabled() {
  return (
    clientEnv.NODE_ENV === "production" &&
    Boolean(clientEnv.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN) &&
    !postHogUnavailable
  );
}

function markUnavailable() {
  postHogUnavailable = true;
}

function run(callback: () => void) {
  if (!isEnabled()) return;

  try {
    callback();
  } catch {
    markUnavailable();
  }
}

export function init() {
  if (typeof window === "undefined" || !isEnabled()) return;

  const token = clientEnv.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  if (!token || posthog.__loaded) return;

  try {
    posthog.init(token, {
      api_host: POSTHOG_PROXY_PATH,
      ui_host: POSTHOG_UI_HOST,
      // SDK defaults handle $pageview/$pageleave on App Router navigation —
      // that's all PostHog Web Analytics needs. Everything else stays off.
      defaults: "2026-01-30",
      autocapture: false,
      capture_exceptions: false,
      // Console output is our only "logging": it rides along inside the
      // session replay instead of a dedicated log pipeline.
      enable_recording_console_log: true,
      mask_all_element_attributes: true,
      mask_all_text: false,
      session_recording: {
        maskAllInputs: true,
        maskInputFn: maskPasswordInput,
        blockSelector: "[data-posthog-block]",
        recordBody: false,
        recordHeaders: false,
      },
      person_profiles: "identified_only",
    });
  } catch {
    markUnavailable();
  }
}

export function identify(distinctId: string, traits?: Record<string, unknown>) {
  run(() => {
    posthog.identify(distinctId, traits as PostHogProperties);
  });
}

export function reset() {
  run(() => {
    posthog.reset();
  });
}
