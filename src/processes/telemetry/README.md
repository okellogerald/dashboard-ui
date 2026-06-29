# Telemetry

This process owns product analytics, error tracking, session replay, and server logs. Application code uses vendor-neutral facades:

- `index.ts` for client analytics and errors.
- `server.ts` for server errors and logs.

Only `providers/posthog/` imports PostHog SDKs. Capability routing in `client/routing.ts` and `server/routing.ts` is the single place that selects a provider.

## Safety

Telemetry is best-effort. Public facade calls are guarded by `safe`, `safeAsync`, or `safeReturn`; provider failures are silent in production and warnings in development. A missing `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` disables telemetry.

## Client behavior

- Product analytics and performance capture run only in production.
- Production App Router pageviews are captured manually on pathname or query-string changes.
- Production users are identified by their TemboPlus identity/email.
- Logout, idle timeout, and password-reset logout reset the PostHog identity.
- Automatic exception capture runs in development and production.
- Session replay runs only in production.
- Visible text and non-password input values are recorded without masking. Password fields and element attributes remain masked; request bodies, headers, and console logs are not recorded.

## First-party ingest proxy

The browser sends events to `/_telemetry/posthog/ingest`. The `%5Ftelemetry` App Router directory encodes the literal `_telemetry` route segment; a normal `_telemetry` directory would be private and non-routable.

The proxy:

- strips cookies and hop-by-hop headers;
- validates and forwards one client IP for GeoIP;
- injects the project token server-side;
- returns `204` when PostHog is unavailable so telemetry never disrupts the UI.

All PostHog endpoints use the EU cluster, matching the Afloat implementation.

## Configuration

`NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` must be available both at build time and runtime:

- Build time enables the browser SDK in the compiled client bundle.
- Runtime enables the ingest proxy, server exception capture, and OTLP logs.

An empty token is supported and disables the complete process.
