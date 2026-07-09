<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# currentDate
Today's date is 2026-03-23.

# Code Organization

## Domain Layer (`src/domains/<domain>/`)

Each domain (auth, wallet, collection, disbursement, transfer) has up to four files:

| File | Name Pattern | Runs On | Purpose |
|------|-------------|---------|---------|
| `client.ts` | `WalletClient` | Browser | Calls internal `/api/*` routes. Used by queries/hooks. |
| `service.ts` | `WalletService` | Server | Calls the real TemboPlus API. Used by API route handlers. |
| `queries.ts` | `WalletQueries` | Browser | React Query hooks wrapping the client. e.g. `WalletQueries.useFetchAllWallets()` |
| `types.ts` | — | Both | Shared TypeScript types for the domain. |

Auth also owns `session.ts` for dashboard session cookies and the `withAuth` API route wrapper.

**Data flow:** Component → `WalletQueries.useFetchX()` → `WalletClient.fetchX()` → `/api/wallets` → `WalletService.fetchX(token)` → TemboPlus API

## API Routes (`src/app/api/`)

- Protected routes use `withAuth` from `@/domains/auth/session` — no manual session checks.
- Login route (`/api/auth/login`) is the only unprotected POST.
- Session route (`/api/auth/session`) has special cookie-clearing logic and uses `getDashboardSession` directly.

```ts
// Standard pattern:
export const GET = withAuth(async (session, request, context) => { ... });
```

## Views, Flows, and Processes

- **App routes** (`src/app/`) — Next.js routing, layouts, metadata, redirects, and API route adapters only. App files are thin: resolve framework inputs and render a View or view-layer shell. Do not create component implementation folders under `src/app/`.
- **Views** (`src/views/<view>/`) — Page-level UI and route-level shells/layout UI. Each view exposes its public components from `index.tsx`; private components and hooks stay inside the view folder. See `src/views/AGENTS.md`.
- **Flows** (`src/flows/<verb>-<noun>/`) — Reusable user journeys. Each flow exposes one launch hook named after it (e.g. `useDownloadStatement()`) whose `start(options)` promise resolves with the flow's result or `null` on dismissal. Sheet/dialog flows mount an imperative host via `FlowsHost` in the dashboard shell; page flows live at a route. See `src/flows/AGENTS.md`.
- **Processes** (`src/processes/<process>/`) — Bespoke protocols that cross the client/server boundary. Do not create a process for ordinary domain CRUD or thin API pass-throughs. See `src/processes/AGENTS.md`.
- **Shared** (`src/shared/`) — Reusable components, providers, global styles, and utilities.

## Naming Conventions

- Domain objects: `XxxClient`, `XxxService`, `XxxQueries` (e.g. `CollectionClient`, `CollectionService`, `CollectionQueries`)
- Query keys: `xxxQueryKeys` (e.g. `walletQueryKeys`)
- Always use the namespace when calling: `WalletQueries.useFetchAllWallets()`, `WalletClient.fetchAllWallets()`, `WalletService.fetchAllWallets(token)`

# Git Conventions

- Use Conventional Commits for commit messages.

# UI Guidelines

## Consistency & Reuse

- **Never create one-off styled elements** when a shared component already exists. Before building inline badges, tags, or labels, check if there is already a reusable component for that concept.
- **Wallet type display**: Always use `<WalletTypeBadge wallet={wallet} />` from `src/shared/components/wallet-type-badge.tsx`. Do not create ad-hoc badges for wallet types — this component ensures consistent styling across the wallet selector, wallet info header, and balances table.
- **Badge component**: Use `<Badge>` from `src/shared/components/ui/badge.tsx` with the appropriate variant. Prefer `variant="secondary"` for metadata labels.
