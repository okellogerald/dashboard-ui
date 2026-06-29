import "server-only";

import type { Instrumentation } from "next";

import { clientEnv } from "./shared/lib/client-env";

export async function registerNode() {
  try {
    const { initTelemetryServer } = await import("./processes/telemetry/server");
    initTelemetryServer();
  } catch (error) {
    if (clientEnv.NODE_ENV !== "production") {
      console.warn("[telemetry] register() failed:", error);
    }
  }
}

export const onNodeRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  try {
    const { captureError, distinctIdFromCookie, flushLogs, log } = await import(
      "./processes/telemetry/server"
    );

    const attributes = {
      source: "next_on_request_error",
      path: request.path,
      method: request.method,
      route_path: context.routePath,
      route_type: context.routeType,
      router_kind: context.routerKind,
      render_source: context.renderSource,
      revalidate_reason: context.revalidateReason,
    };

    log({
      level: "error",
      body: "Unhandled Next.js request error",
      attributes,
    });

    await captureError({
      error,
      distinctId: distinctIdFromCookie(request.headers.cookie),
      properties: attributes,
    });

    await flushLogs();
  } catch (hookError) {
    if (clientEnv.NODE_ENV !== "production") {
      console.warn("[telemetry] onRequestError failed:", hookError);
    }
  }
};
