import type {
  ClientAnalyticsProvider,
  ClientErrorTrackingProvider,
  ClientReactAdapter,
  ClientSessionReplayProvider,
} from "../types";
import {
  postHogAnalytics,
  postHogErrorTracking,
  postHogReactAdapter,
  postHogSessionReplay,
} from "./providers/posthog";

export const clientAnalytics: ClientAnalyticsProvider | null = postHogAnalytics;
export const clientErrorTracking: ClientErrorTrackingProvider | null = postHogErrorTracking;
export const clientSessionReplay: ClientSessionReplayProvider | null = postHogSessionReplay;
export const clientReactAdapter: ClientReactAdapter | null = postHogReactAdapter;
