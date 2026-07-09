# AGENTS.md — flows/

**Read root [AGENTS.md](../../AGENTS.md) first.**

## 1. Vocabulary

| Term | Definition |
|---|---|
| **Flow** | A single, specific user journey toward a single goal. One state shape, one submission. `download-statement` is a flow. |
| **Launch hook** | The single public hook a caller uses to discover every way to start the flow and every supported initialization option. Its file is `use-<verb>-<noun>.tsx`. |
| **Layout** | The React component that renders a flow. It lives in `layout.tsx` and is named `*Layout`; it is not itself called a flow. |
| **Host** | The component that mounts a dialog/sheet flow's container once. Defined next to the launch hook in the `use-*` module and rendered by `FlowsHost` in the dashboard shell. |

A flow's logic is independent of every other flow. If two flows need the same step or widget, lift it to `_shared/` (across flows) or `shared/components/` (across the app) — never import another flow's internals.

## 2. Naming

Folder name: **`<verb>-<noun>`**.

| Folder | Launch hook | Layout export |
|---|---|---|
| `flows/change-wallet/` | `useChangeWallet()` | `ChangeWalletLayout` |
| `flows/download-statement/` | `useDownloadStatement()` | `DownloadStatementLayout` |
| `flows/download-collection-history/` | `useDownloadCollectionHistory()` | `DownloadCollectionHistoryLayout` |
| `flows/download-disbursement-history/` | `useDownloadDisbursementHistory()` | `DownloadDisbursementHistoryLayout` |
| `flows/transfer-funds/` | `useTransferFunds()` | `TransferFundsLayout` |
| `flows/view-collection-details/` | `useViewCollectionDetails()` | `ViewCollectionDetailsLayout` |
| `flows/view-disbursement-details/` | `useViewDisbursementDetails()` | `ViewDisbursementDetailsLayout` |
| `flows/view-wallet-info/` | `useViewWalletInfo()` | `ViewWalletInfoLayout` |

The hook's returned controller is the complete catalogue of launch paths. Use `.start(options)` for the default entry, plus explicit entries named for context (`.startWithBeneficiary(id)`, …) as flows grow variants. Export the options, result, and controller types from the `use-*` module and the flow barrel. Do not hide another launch path in a component, provider, or coordinator.

## 3. Anatomy of a flow

```
flows/download-statement/
├── index.ts                     # public barrel
├── use-download-statement.tsx   # launch hook + imperative host
└── layout.tsx                   # DownloadStatementLayout
```

A simple flow has exactly `use-<flow>.tsx`, `layout.tsx`, and `index.ts`. A complex flow may add `steps/`, `hooks/`, or `models/`, but the launch API and renderer keep the same names. `index.ts` exports the launch hook, host, controller type, result type, and start-options type. It does **not** re-export the layout value — hosts lazy-load `layout.tsx` so an unopened flow stays out of the initial bundle. External callers import from `@/flows/<flow>`.

## 4. Launch hook pattern

Every flow is driven by `createImperativeDialog` from `@/shared/lib/imperative-dialog` — module-level state, no React context, no provider. The `use-*` module defines:

```tsx
const downloadStatementDialog = createImperativeDialog<StartOptions, Result>();

const controller = {
  start: (opts: StartOptions) => downloadStatementDialog.show(opts),
};

export function DownloadStatementHost() { /* renders <Sheet> from dialog state */ }

export function useDownloadStatement() {
  return controller;
}
```

- `start(opts)` returns a promise that resolves with the flow's **result**, or `null` when dismissed.
- The host calls `complete(result)` only on terminal success and `dismiss()` for every cancellation path (overlay close, Esc, Cancel button).
- A controller is single-flight: starting a flow that is already open settles the previous invocation with `null`.
- The `state.key` remounts the layout on each invocation, so flows never leak state between runs.
- Mutation failures leave the sheet and promise active so the user can retry.

What the launch hook does NOT do: manage drafts, step state, or submission — those live inside the flow's layout/hooks.

## 5. Public contract per layout

```ts
export interface DownloadStatementLayoutProps {
  wallet: Wallet;
  defaultRange?: WalletStatementRange;
  onComplete?: (result: DownloadStatementResult) => void;
  onCancel?: () => void;
}
```

- All input is in props. No reading from `useParams`/`useSearchParams` inside the layout; the launch or route surface is responsible for that.
- `onComplete` fires on terminal success; the layout itself does not navigate.
- `onCancel` fires when the user explicitly bails. View-only flows may expose a single `onClose` instead.
- Reuse types from `@temboplus/tembo-dashboard` and the `domains/` layer — don't redeclare wallets, filters, or history rows.
- Don't call `fetch` directly. Go through a `domains/` client or mutation hook. The mutation hook handles error toasts and cache invalidation.

## 6. Launch mechanisms

A flow layout is mounted in one of three ways. The layout itself doesn't know which.

### 6.1 Sheet (all current flows)

The host defined in the `use-*` module wraps ShadCN `<Sheet side="right">` and is mounted once via `FlowsHost` in the dashboard shell:

```tsx
const downloadStatement = useDownloadStatement();
<Button onClick={() => void downloadStatement.start({ wallet })}>Download</Button>;
```

Pick a sheet when the flow has vertical detail (forms, long summaries).

### 6.2 Dialog

Same host/controller shape, mounted in a ShadCN `<Dialog>` instead of a `<Sheet>`. Pick a dialog for short, focused interactions (confirmations, single-field edits, pickers).

### 6.3 Page (route-mounted)

For journeys that deserve a URL (multi-step, shareable, resumable), the flow lives at a route instead of a host:

- The launch hook navigates: `router.push("/thing/new?return_to=" + pathname)` — it still is the only public entry point.
- A `route.tsx` in the flow folder parses search params and renders the layout full-screen; `src/app/**/page.tsx` stays a thin adapter that renders it.
- `onComplete`/`onCancel` navigate back to the validated same-origin `return_to` path.

No current flow is route-mounted; follow this shape when one becomes big enough to need it.

## 7. Adding a new flow

1. Create `flows/<verb>-<noun>/` with `layout.tsx`, `use-<verb>-<noun>.tsx`, `index.ts`.
2. Lazy-load the layout inside the host (`React.lazy` + `FlowLoader` fallback).
3. Mount the host in `flows/flows-host.tsx` (sheet/dialog flows only).
4. Launch it from callers via the hook — never render a layout directly from a view.

## 8. What NOT to do

- Don't add a central flow enum, registry, or context. Each flow owns its controller.
- Don't pass callbacks into `start()` options — return data through the promise result instead.
- Don't read URL state inside the flow. Pass via props.
- Don't make a flow aware of which feature triggered it.
- Don't toast inside the flow on mutation error when the mutation hook already does it.
- Don't reach into another flow's internals.
