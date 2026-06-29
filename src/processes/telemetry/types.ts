import type { ReactElement, ReactNode } from "react";

export type LogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

export type Properties = Record<string, unknown>;

export interface ClientAnalyticsProvider {
  init(): void;
  isEnabled(): boolean;
  track(event: string, properties?: Properties): void;
  pageView(url: string, properties?: Properties): void;
  identify(distinctId: string, traits?: Properties): void;
  setGroup(type: string, key: string, properties?: Properties): void;
  reset(): void;
}

export interface ClientErrorTrackingProvider {
  captureError(error: unknown, context?: Properties): void;
}

export interface ClientSessionReplayProvider {
  readonly providerName: string;
}

export interface ClientReactAdapter {
  Provider(props: { children: ReactNode }): ReactElement;
}

export interface ServerErrorTrackingProvider {
  captureError(input: {
    error: unknown;
    distinctId?: string;
    properties?: Properties;
  }): Promise<void>;
  scheduleCapture(input: { error: unknown; distinctId?: string; properties?: Properties }): void;
  distinctIdFromCookie(cookieHeader?: string | string[]): string | undefined;
}

export interface ServerLoggingProvider {
  init(): void;
  log(input: { level: LogLevel; body: string; attributes?: Properties }): void;
  scheduleFlush(): void;
  flush(): Promise<void>;
}
