/**
 * Vendor-neutral telemetry capability interface.
 *
 * A provider (PostHog today) implements `ClientTelemetryProvider`;
 * `client/routing.ts` binds the capability to exactly one provider — that's
 * the single place where vendor choice lives. The app only ever calls the
 * facade in `./index.ts` and never imports provider modules directly.
 */

export type Properties = Record<string, unknown>;

export interface ClientTelemetryProvider {
  /** Called once at app boot from instrumentation-client.ts. */
  init(): void;
  isEnabled(): boolean;
  identify(distinctId: string, traits?: Properties): void;
  reset(): void;
}
