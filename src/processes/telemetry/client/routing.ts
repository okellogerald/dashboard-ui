/**
 * Client-side capability routing.
 *
 * To swap telemetry to a different provider, change the import on this page.
 * The rest of the app never imports provider modules directly — it goes
 * through the facade in `../index.ts`, which reads from this binding.
 */

import type { ClientTelemetryProvider } from "../types";
import { postHogTelemetry } from "./providers/posthog";

export const clientTelemetry: ClientTelemetryProvider | null = postHogTelemetry;
