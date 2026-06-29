# Views

A view is a page-level UI surface or route-level UI shell rendered by the App Router. Route files own URL and framework concerns; views own all rendered feature and shell UI.

## Structure

```text
views/wallet-detail/
├── index.tsx
├── components/
├── hooks/
└── types.ts
```

- `index.tsx` is the view's public entry point.
- `components/`, `hooks/`, and `types.ts` are private to that view.
- External code imports the view folder, never its internals.
- A deliberate route alias may render the same view, but it must remain a thin route adapter.

## Boundaries

- App Router `page.tsx` files resolve `params` or `searchParams`, declare metadata, and render a View. They do not contain page UI.
- App Router `layout.tsx` files render view-layer shells. Layout components and chrome live under `src/views/`, not `src/app/**/_components`.
- Do not create `_components` folders or component implementation files anywhere under `src/app/`.
- Views consume data through `XxxQueries`; they never call `fetch` or `XxxService` directly.
- View-local hooks may coordinate query state, filtering, sorting, and pagination.
- Reusable user journeys belong in `src/flows/`; views only trigger them.
- Components shared by unrelated views belong in `src/shared/`.
- Never import another view's private components or hooks.

## Naming

- Folder names are short kebab-case nouns such as `wallet-detail`.
- Public components use the `View` suffix, such as `WalletDetailView`.
- Files use kebab-case.
