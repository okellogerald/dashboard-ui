import { clientEnv } from "@/shared/lib/client-env";

const PREFIX = "[telemetry]";

function reportError(operation: string, error: unknown) {
  if (clientEnv.NODE_ENV === "production") return;
  console.warn(`${PREFIX} ${operation} failed:`, error);
}

export function safe(operation: string, callback: () => void): void {
  try {
    callback();
  } catch (error) {
    reportError(operation, error);
  }
}

export async function safeAsync(
  operation: string,
  callback: () => Promise<void> | void,
): Promise<void> {
  try {
    await callback();
  } catch (error) {
    reportError(operation, error);
  }
}

export function safeReturn<T>(operation: string, callback: () => T, fallback: T): T {
  try {
    return callback();
  } catch (error) {
    reportError(operation, error);
    return fallback;
  }
}
