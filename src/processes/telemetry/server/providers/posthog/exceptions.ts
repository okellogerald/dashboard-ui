import "server-only";

import { after } from "next/server";
import { PostHog } from "posthog-node";

import { getPostHogProjectToken } from "@/shared/lib/env";

import type { Properties, ServerErrorTrackingProvider } from "../../../types";

const POSTHOG_SERVER_HOST = "https://eu.i.posthog.com";

let postHogServer: PostHog | null = null;

function isEnabled() {
  return Boolean(getPostHogProjectToken());
}

function getClient() {
  const token = getPostHogProjectToken();
  if (!token) return null;

  if (!postHogServer) {
    postHogServer = new PostHog(token, {
      host: POSTHOG_SERVER_HOST,
      flushAt: 1,
      flushInterval: 0,
    });
  }

  return postHogServer;
}

function distinctIdFromCookie(cookieHeader?: string | string[]) {
  const cookieString = Array.isArray(cookieHeader) ? cookieHeader.join("; ") : cookieHeader;

  if (!cookieString) return undefined;

  const match = cookieString.match(/(?:^|;\s*)ph_[^=]*_posthog=([^;]+)/);
  if (!match?.[1]) return undefined;

  try {
    const postHogCookie = JSON.parse(decodeURIComponent(match[1])) as {
      distinct_id?: unknown;
    };
    return typeof postHogCookie.distinct_id === "string" ? postHogCookie.distinct_id : undefined;
  } catch {
    return undefined;
  }
}

async function captureError(input: {
  error: unknown;
  distinctId?: string;
  properties?: Properties;
}) {
  const client = getClient();
  if (!client) return;

  try {
    await client.captureExceptionImmediate(
      input.error,
      input.distinctId ?? "server",
      input.properties,
    );
  } catch (error) {
    console.error("Could not capture PostHog server exception", error);
  }
}

function scheduleCapture(input: { error: unknown; distinctId?: string; properties?: Properties }) {
  if (!isEnabled()) return;
  after(async () => {
    await captureError(input);
  });
}

export const postHogServerErrorTracking: ServerErrorTrackingProvider = {
  captureError,
  scheduleCapture,
  distinctIdFromCookie,
};
