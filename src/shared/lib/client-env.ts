/**
 * Client-safe environment values. Next.js statically inlines literal
 * NEXT_PUBLIC_* and NODE_ENV reads, so do not replace these with dynamic
 * process.env access.
 */

export type NodeEnv = "development" | "production" | "test";

const nodeEnv = process.env.NODE_ENV;

export const clientEnv = Object.freeze({
  NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN:
    process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim() || undefined,
  NODE_ENV: (nodeEnv === "production" || nodeEnv === "test" ? nodeEnv : "development") as NodeEnv,
});
