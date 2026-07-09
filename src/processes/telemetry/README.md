# Telemetry

Deliberately minimal, client-only telemetry. PostHog receives exactly two things, both only in production:

1. **Session replays** — with console logs recorded inside the replay. This is the only "logging" we have; there is no dedicated log pipeline for client or server code.
2. **Web Analytics** — the SDK's default `$pageview`/`$pageleave` events, captured automatically on App Router navigation. This powers the PostHog Web Analytics dashboard (referrers, top pages, visitors).

There is intentionally **no** custom event tracking, no error tracking, no autocapture, and no server-side telemetry. If you need one of those, extend the facade in `index.ts` and implement it in `posthog.ts` — don't call the vendor SDK from app code.

## Structure

Flat, one provider:

- `index.ts` — the facade. App code imports only from here: `initTelemetryClient()`, `identify()`, `reset()`, and `TelemetryProvider`.
- `posthog.ts` — the only file that imports `posthog-js`; owns the init config. Swapping vendors means replacing this file and updating the facade's imports.
- `react.tsx` — `TelemetryProvider`; its only job is identifying the signed-in user so replays are attributable.
- `privacy.ts` — replay input masking.
- `safe.ts` — the never-throw guard around every facade call.

## Behavior

- Runs **only in production** with a non-empty `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`. Dev and test send nothing.
- Users are identified by their TemboPlus identity/email (except on `/login`). Logout and idle timeout call `reset()`.
- Replay masking: password inputs and element attributes are masked; visible text is recorded; request bodies/headers are not. Add `data-posthog-block` to an element to block it from recordings.
- Best-effort: every facade call is wrapped in `safe(...)`; provider failures are silent in production, console warnings in development.

## First-party ingest proxy

The browser sends events to `/_telemetry/posthog/ingest` (the `%5Ftelemetry` App Router directory encodes the literal `_telemetry` segment). The proxy strips cookies, forwards one validated client IP for GeoIP, injects the project token server-side, and returns `204` when PostHog is unavailable. All PostHog endpoints use the EU cluster.
