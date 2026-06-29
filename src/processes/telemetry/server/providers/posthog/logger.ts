import "server-only";

import { type LogAttributes, logs, SeverityNumber } from "@opentelemetry/api-logs";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { BatchLogRecordProcessor, LoggerProvider } from "@opentelemetry/sdk-logs";
import { after } from "next/server";

import { getNodeEnv, getPostHogProjectToken } from "@/shared/lib/env";

import type { LogLevel, Properties, ServerLoggingProvider } from "../../../types";

const POSTHOG_OTLP_HOST = "https://eu.i.posthog.com";
const SERVICE_NAME = "temboplus-dashboard-server";

const token = getPostHogProjectToken();

const loggerProvider = (() => {
  if (!token) return null;

  try {
    return new LoggerProvider({
      resource: resourceFromAttributes({
        "service.name": SERVICE_NAME,
        "deployment.environment": getNodeEnv(),
      }),
      processors: [
        new BatchLogRecordProcessor(
          new OTLPLogExporter({
            url: `${POSTHOG_OTLP_HOST.replace(/\/$/, "")}/i/v1/logs`,
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
          {
            exportTimeoutMillis: 3_000,
            scheduledDelayMillis: 1_000,
          },
        ),
      ],
    });
  } catch (error) {
    if (getNodeEnv() !== "production") {
      console.warn("[telemetry] PostHog OTel logger init failed:", error);
    }
    return null;
  }
})();

function init() {
  if (!loggerProvider) return;
  logs.setGlobalLoggerProvider(loggerProvider);
}

function log(input: { level: LogLevel; body: string; attributes?: Properties }) {
  if (!loggerProvider) return;

  const logger = loggerProvider.getLogger(SERVICE_NAME);
  logger.emit({
    body: input.body,
    severityNumber: severityNumberForLevel(input.level),
    severityText: input.level.toUpperCase(),
    attributes: toLogAttributes(input.attributes),
  });
}

function scheduleFlush() {
  if (!loggerProvider) return;
  after(async () => {
    await flush();
  });
}

async function flush() {
  if (!loggerProvider) return;

  try {
    await loggerProvider.forceFlush();
  } catch {
    // Telemetry must never fail application requests.
  }
}

function severityNumberForLevel(level: LogLevel) {
  switch (level) {
    case "trace":
      return SeverityNumber.TRACE;
    case "debug":
      return SeverityNumber.DEBUG;
    case "info":
      return SeverityNumber.INFO;
    case "warn":
      return SeverityNumber.WARN;
    case "error":
      return SeverityNumber.ERROR;
    case "fatal":
      return SeverityNumber.FATAL;
  }
}

function toLogAttributes(attributes?: Properties): LogAttributes | undefined {
  if (!attributes) return undefined;

  const logAttributes: LogAttributes = {};
  for (const [key, value] of Object.entries(attributes)) {
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean" ||
      value === null ||
      value === undefined
    ) {
      logAttributes[key] = value as LogAttributes[string];
      continue;
    }

    logAttributes[key] = JSON.stringify(value);
  }

  return logAttributes;
}

export const postHogServerLogging: ServerLoggingProvider = {
  init,
  log,
  scheduleFlush,
  flush,
};
