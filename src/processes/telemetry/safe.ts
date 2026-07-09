import { clientEnv } from "@/shared/lib/client-env";

const PREFIX = "[telemetry]";

/**
 * Safety boundary for telemetry calls. Telemetry is best-effort, never
 * load-bearing: a failing provider is swallowed here and surfaced only as a
 * dev-mode console warning.
 */
export function safe(operation: string, callback: () => void): void {
  try {
    callback();
  } catch (error) {
    if (clientEnv.NODE_ENV === "production") return;
    console.warn(`${PREFIX} ${operation} failed:`, error);
  }
}
