# Processes

A process owns a bespoke protocol that crosses the browser/server boundary. It keeps the complete protocol and its boundary-specific adapters together.

Use a process when at least two of these apply:

1. It has a stateful handshake or lifecycle across the boundary.
2. The server owns bespoke state beyond the upstream TemboPlus API.
3. Its wire format is not a thin domain DTO pass-through.
4. Multiple UI surfaces consume the same cross-boundary protocol.

Ordinary CRUD remains in `domains/`, `app/api/`, and shared server helpers.

## Boundaries

- Client entry points use `"use client"` and never import server providers.
- Server entry points use `import "server-only"` and never enter client bundles.
- Shared schemas and types must be isomorphic.
- Vendor SDKs stay behind the process facade (one `<vendor>.ts` module, or `providers/<vendor>/` once a process has more than one provider); application code imports only process facades.
- Telemetry is best-effort and must never fail an application request or prevent boot.
