"use client";

/**
 * Client-side telemetry facade — the whole app talks to telemetry through
 * this barrel. Every exported call is wrapped in `safe(...)`: telemetry is
 * best-effort and must never throw into app code.
 *
 * Deliberately minimal. PostHog receives session replays (with console logs
 * riding inside the recording) and the default pageview/pageleave events that
 * power Web Analytics. There is no custom event tracking, no error tracking,
 * and no server-side telemetry.
 */

import * as postHog from "./posthog";
import { safe } from "./safe";

export { TelemetryProvider } from "./react";

export type Properties = Record<string, unknown>;

/** Initialise client telemetry. Call once from `instrumentation-client.ts`. */
export function initTelemetryClient() {
  safe("initTelemetryClient", () => {
    postHog.init();
  });
}

/** Ties the current PostHog session to the signed-in user. */
export function identify(distinctId: string, traits?: Properties) {
  safe("identify", () => {
    postHog.identify(distinctId, traits);
  });
}

/** Clears the PostHog identity — call on logout and idle timeout. */
export function reset() {
  safe("reset", () => {
    postHog.reset();
  });
}
