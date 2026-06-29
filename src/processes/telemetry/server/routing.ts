import "server-only";

import type { ServerErrorTrackingProvider, ServerLoggingProvider } from "../types";
import { postHogServerErrorTracking, postHogServerLogging } from "./providers/posthog";

export const serverErrorTracking: ServerErrorTrackingProvider | null = postHogServerErrorTracking;
export const serverLogging: ServerLoggingProvider | null = postHogServerLogging;
