import "server-only";

import { safe, safeAsync, safeReturn } from "./safe";
import { serverErrorTracking, serverLogging } from "./server/routing";
import type { LogLevel, Properties } from "./types";

export type { LogLevel, Properties } from "./types";

export function initTelemetryServer() {
  safe("initTelemetryServer", () => {
    serverLogging?.init();
  });
}

export async function captureError(input: {
  error: unknown;
  distinctId?: string;
  properties?: Properties;
}) {
  await safeAsync("captureError", async () => {
    await serverErrorTracking?.captureError(input);
  });
}

export function scheduleErrorCapture(input: {
  error: unknown;
  distinctId?: string;
  properties?: Properties;
}) {
  safe("scheduleErrorCapture", () => {
    serverErrorTracking?.scheduleCapture(input);
  });
}

export function distinctIdFromCookie(cookieHeader?: string | string[]) {
  return safeReturn(
    "distinctIdFromCookie",
    () => serverErrorTracking?.distinctIdFromCookie(cookieHeader),
    undefined,
  );
}

export function log(input: { level: LogLevel; body: string; attributes?: Properties }) {
  safe("log", () => {
    serverLogging?.log(input);
  });
}

export function scheduleLogFlush() {
  safe("scheduleLogFlush", () => {
    serverLogging?.scheduleFlush();
  });
}

export async function flushLogs() {
  await safeAsync("flushLogs", async () => {
    await serverLogging?.flush();
  });
}
