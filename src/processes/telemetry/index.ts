"use client";

import { clientAnalytics, clientErrorTracking } from "./client/routing";
import { safe } from "./safe";
import type { Properties } from "./types";

export { TelemetryProvider } from "./client/react";
export type { Properties } from "./types";

export function initTelemetryClient() {
  safe("initTelemetryClient", () => {
    clientAnalytics?.init();
  });
}

export function track(event: string, properties?: Properties) {
  safe("track", () => {
    clientAnalytics?.track(event, properties);
  });
}

export function pageView(url: string, properties?: Properties) {
  safe("pageView", () => {
    clientAnalytics?.pageView(url, properties);
  });
}

export function identify(distinctId: string, traits?: Properties) {
  safe("identify", () => {
    clientAnalytics?.identify(distinctId, traits);
  });
}

export function setGroup(type: string, key: string, properties?: Properties) {
  safe("setGroup", () => {
    clientAnalytics?.setGroup(type, key, properties);
  });
}

export function reset() {
  safe("reset", () => {
    clientAnalytics?.reset();
  });
}

export function captureError(error: unknown, context?: Properties) {
  safe("captureError", () => {
    clientErrorTracking?.captureError(error, context);
  });
}
