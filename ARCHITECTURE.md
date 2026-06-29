# Architecture

## Overview

This is a Next.js dashboard for TemboPlus — a fintech platform handling wallets, collections (incoming payments), and disbursements (outgoing payments). The app uses a **BFF (Backend-for-Frontend)** pattern: the browser never talks to the TemboPlus API directly. Instead, it calls internal `/api/*` routes which forward requests with the authenticated token.

```
Browser (React)  →  /api/* (Next.js route handlers)  →  TemboPlus API
  ↑                        ↑
  Client + Queries         Service (server-side)
```

## Directory Structure

```
src/
├── app/                    # Next.js routing and API adapters only
│   ├── (dashboard)/        # Authenticated route definitions
│   ├── %5Ftelemetry/       # Literal /_telemetry ingest route
│   ├── api/                # API route handlers (BFF layer)
│   └── login/              # Public login route
├── domains/                # Business logic organized by domain
│   ├── auth/
│   ├── collection/
│   ├── disbursement/
│   ├── transfer/
│   └── wallet/
├── flows/                  # Global UI flows (sheets/modals)
│   ├── change-wallet/
│   ├── download-history/
│   ├── download-statement/
│   ├── transaction-details/
│   ├── transfer/
│   ├── wallet-info/
│   └── _lib/               # Flow provider, outlet, and registry
├── processes/              # Bespoke client/server protocols
│   └── telemetry/          # Analytics, errors, replay, and server logs
├── views/                  # Page UI and route-level shells
│   ├── dashboard-shell/
│   ├── login/
│   ├── settings/
│   ├── wallet-balances/
│   └── wallet-detail/
└── shared/                 # Reusable UI, providers, global styles, helpers
    ├── components/
    ├── lib/
    ├── providers/
    ├── styles/
    └── ...
```

## Domain Layer

Each domain folder (`src/domains/<name>/`) contains up to four files with consistent naming:

### `client.ts` — Browser-side API client

**Naming:** `XxxClient` (e.g. `WalletClient`, `CollectionClient`)

Runs in the browser. Calls the internal `/api/*` routes using the shared `api` helper. Handles JSON revival (converting plain JSON back into model instances).

```ts
// Usage:
const wallets = await WalletClient.fetchAllWallets();
```

### `service.ts` — Server-side API caller

**Naming:** `XxxService` (e.g. `WalletService`, `CollectionService`)

Runs on the server (inside API route handlers only). Calls the real TemboPlus API using the authenticated token. This is the only code that touches external APIs.

```ts
// Usage (inside a route handler):
const wallets = await WalletService.fetchAllWallets(session.token);
```

### `queries.ts` — React Query hooks

**Naming:** `XxxQueries` (e.g. `WalletQueries`, `CollectionQueries`)

Wraps `XxxClient` methods in `useQuery`/`useMutation` hooks. Always called with the namespace prefix for clarity.

```ts
// Usage (inside a React component):
const { data } = WalletQueries.useFetchAllWallets();
```

Query key factories are exported separately as `xxxQueryKeys` for cache invalidation.

### `types.ts` — Shared types

Domain-specific TypeScript types used by both client and service.

## Data Flow

A complete request cycle for fetching wallets:

```
1. React component calls WalletQueries.useFetchAllWallets()
2. React Query calls WalletClient.fetchAllWallets()
3. WalletClient sends GET /api/wallets (browser → Next.js server)
4. API route handler (wrapped with withAuth) extracts session
5. Handler calls WalletService.fetchAllWallets(session.token)
6. WalletService calls TemboPlus API with the token
7. Response flows back: TemboPlus → Service → Route → Client → Query → Component
```

## API Route Authentication

All protected routes use the `withAuth` higher-order function from `@/domains/auth/session`:

```ts
import { withAuth } from "@/domains/auth/session";

export const GET = withAuth(async (session, request, context) => {
  // session.token — the TemboPlus API token
  // session.user  — { email, name }
  const data = await SomeService.fetch(session.token);
  return NextResponse.json(data);
});
```

`withAuth` handles the session check and returns 401 if unauthorized. The handler receives the validated session as its first argument.

**Exceptions:**
- `/api/auth/login` — No auth needed (it creates the session)
- `/api/auth/session` — Uses `getDashboardSession` directly (has special cookie-clearing logic)

## Session & Security

- Sessions are HMAC-signed cookies (no external session store)
- **Absolute expiry:** 2 hours (`DASHBOARD_SESSION_MAX_AGE`)
- **Idle timeout:** 15 minutes (client-side, via `useIdleTimeout` hook)
- Token is stored in the session cookie, never exposed to the browser

## Views, Flows, and Processes

**Views** (`src/views/`) own all page UI and route-level shell UI. App Router pages and layouts are thin framework adapters that resolve route inputs and render a view. Component implementations never live under `src/app/`.

**Flows** (`src/flows/`) are global UI interactions that can be triggered from anywhere in the app using `useFlow()`. They render as sheets or modals via a global provider. Each flow declares what props it needs.

**Processes** (`src/processes/`) own bespoke protocols spanning client and server. Plain CRUD stays in the domain/BFF layers. Telemetry is currently the only process.

```ts
// Trigger from anywhere:
const { startFlow } = useFlow();
startFlow(Flow.Transfer, { fromWallet });
startFlow(Flow.TransactionDetails, { transaction });
```

## Telemetry

The telemetry process exposes vendor-neutral client and server facades while keeping PostHog SDK imports inside provider modules. It provides:

- production App Router pageviews, performance capture, and authenticated-user identity;
- development and production client/server exception capture;
- production-only session replay with visible text and non-password input values unmasked;
- OpenTelemetry logs sent to PostHog's EU OTLP endpoint;
- a first-party `/_telemetry/posthog/ingest` proxy that strips session cookies.

Telemetry is disabled when `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` is empty and is always best-effort: failures never block boot or application requests. See `src/processes/telemetry/README.md`.
