"use client";

import posthog from "posthog-js";

import { clientEnv } from "@/shared/lib/client-env";

import { maskPasswordInput } from "./privacy";

const POSTHOG_CAPTURE_CONSOLE_LOGS = false;
const POSTHOG_REPLAY_CONSOLE_LOGS = false;
const POSTHOG_MASK_ALL_TEXT = false;
const POSTHOG_SERVICE_NAME = "temboplus-dashboard-web";
const POSTHOG_PROXY_PATH = "/_telemetry/posthog/ingest";
const POSTHOG_UI_HOST = "https://eu.posthog.com";
const POSTHOG_RECORD_SESSION_REPLAYS = clientEnv.NODE_ENV === "production";

let postHogClientUnavailable = false;

export function isPostHogClientEnabled() {
  return Boolean(clientEnv.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN) && !postHogClientUnavailable;
}

function markPostHogClientUnavailable() {
  postHogClientUnavailable = true;
}

export function runPostHogClient(callback: () => void) {
  if (!isPostHogClientEnabled()) return;

  try {
    callback();
  } catch {
    markPostHogClientUnavailable();
  }
}

export function initPostHogClient() {
  if (typeof window === "undefined" || !isPostHogClientEnabled()) return;

  const token = clientEnv.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
  if (!token || posthog.__loaded) return;

  try {
    posthog.init(token, {
      api_host: POSTHOG_PROXY_PATH,
      ui_host: POSTHOG_UI_HOST,
      defaults: "2026-01-30",
      capture_pageview: false,
      capture_pageleave: true,
      capture_exceptions: {
        capture_unhandled_errors: true,
        capture_unhandled_rejections: true,
        capture_console_errors: false,
      },
      capture_performance: {
        network_timing: true,
        web_vitals: true,
      },
      disable_session_recording: !POSTHOG_RECORD_SESSION_REPLAYS,
      enable_recording_console_log: POSTHOG_RECORD_SESSION_REPLAYS && POSTHOG_REPLAY_CONSOLE_LOGS,
      logs: {
        captureConsoleLogs: POSTHOG_CAPTURE_CONSOLE_LOGS,
        serviceName: POSTHOG_SERVICE_NAME,
        environment: clientEnv.NODE_ENV,
      },
      mask_all_element_attributes: true,
      mask_all_text: POSTHOG_MASK_ALL_TEXT,
      session_recording: {
        maskAllInputs: true,
        maskInputFn: maskPasswordInput,
        maskTextSelector: POSTHOG_MASK_ALL_TEXT ? "body" : null,
        blockSelector: "[data-posthog-block]",
        recordBody: false,
        recordHeaders: false,
      },
      person_profiles: "identified_only",
    });
  } catch {
    markPostHogClientUnavailable();
  }
}
