# DJ YS Operations MCP v2

## Value Proposition

Give DJ YS owners and active staff a narrow, secure conversational interface to the same production operations data used by the private command center. The server is for quick operational lookups and explicit, accountable updates—not for exposing the public site or porting the dashboard into chat.

**Target users:** DJ YS owners and invited staff members with an active staff record.

**Current pain:** answering questions such as “what is next Saturday?” or recording a follow-up requires navigating several internal views, while the assistant cannot safely read or update the source-of-truth records.

**Core actions:**

1. Read a minimal list or detail view of leads, calendar dates/bookings, and tasks.
2. Read approved client-planning context for a specific booking when the staff role permits it.
3. Perform a small allowlisted set of validated lead, booking, task, or approved-planning mutations with explicit identifiers and idempotency keys.

## Why an LLM?

**Conversational win:** staff can ask focused operational questions in natural language and receive concise, structured results without hunting through multiple screens.

**LLM contribution:** interpret the user’s intent, select a narrow tool, summarize returned operational data, and gather missing fields before a mutation.

**What the LLM lacks:** authenticated staff identity, role/capability state, authoritative D1 data, validation rules, and permission to perform real operations. The MCP server supplies only those bounded capabilities.

## Experience Overview

There is no custom MCP dashboard or public view in this release. An authenticated assistant discovers the server’s tools, calls a read tool, and receives a compact structured result with stable IDs. When a future mutation is enabled, the assistant must provide the complete validated payload plus an idempotency key; the server will return the canonical updated projection and an audit event identifier. Errors are safe, structured, and do not reveal records or secrets.

## Product Context

- **Host:** the existing DJ YS ChatGPT Sites worker; the MCP handler is mounted at the Sites-native `/api/mcp` resource URL.
- **Protocol:** MCP revisions `2025-11-25`, `2025-06-18`, and `2025-03-26`, using stateless Streamable HTTP JSON-RPC. Initialization negotiates the caller's supported revision; the foundation returns JSON responses and does not advertise legacy SSE.
- **Database:** the existing Cloudflare D1 `DB` binding and operational tables are the only source of truth. Demo/sample fallbacks are forbidden.
- **Authentication:** an opaque high-entropy bearer token. Only a SHA-256 hash is persisted. Each token is bound to a staff email; every request reloads the current active staff record and role before capabilities are evaluated.
- **Authorization:** server-side capability mapping. Tool discovery is filtered by the caller’s capabilities and every tool call re-checks the required capability.
- **Provisioning:** the private owner-only `/api/mcp/tokens` endpoint lists token metadata, mints a token, or revokes a token. The provisioning owner must also have an active D1 `staff_members` owner record; environment-admin status alone does not bypass that check. Plaintext is returned only in the mint response and cannot be retrieved later. Tokens are never logged, stored in plaintext, or accepted from a query string.
- **OAuth:** not implemented or claimed by this foundation. Connecting clients that require OAuth 2.1 will need a later authorization-server layer.
- **Rate limits:** per-token, fixed-window limits stored in D1. Reads and mutations have separate limits; limits fail closed when persistence is unavailable.
- **Audit:** authentication failures are not allowed to disclose staff state. Every accepted mutation and denied mutation attempt records a redacted audit event. Tool inputs stored in audit metadata must exclude freeform client notes and secrets.

## Security and Privacy Contract

The MCP server is owner/staff only. It must not expose anonymous/public data tools, payments or payment mutations, secrets, credentials, private file contents, unrestricted SQL, raw tables, staff membership administration, permission bypasses, or public-form writes. Returned objects use explicit minimal projections; private notes, access tokens, file keys, and unnecessary contact data are omitted.

The implementation must:

- require `Authorization: Bearer <token>` over HTTPS;
- compare token hashes without ever querying or logging plaintext tokens;
- reject inactive/revoked/expired tokens and inactive staff on every request;
- bind capabilities to the current staff role rather than claims embedded in the token;
- validate all JSON-RPC envelopes, tool names, arguments, record identifiers, field lengths, enums, dates, and pagination limits;
- require an idempotency key for each mutation and return the original result on safe retries;
- use parameterized D1 statements only;
- use fail-closed authentication, authorization, rate-limit, and audit behavior;
- return generic external errors with stable error codes and no stack traces;
- send `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, and a restrictive `Content-Security-Policy` on every response.

## Initial Tool Contract

The isolated foundation intentionally starts with a small read set while mutation executors are wired to the application’s canonical transaction layer.

| Tool | Purpose | Minimal required capability |
| --- | --- | --- |
| `djys_list_leads` | List recent leads with bounded filters and pagination | `leads:read` |
| `djys_get_lead` | Read one lead’s operational summary | `leads:read` |
| `djys_list_calendar` | List bookings/events in a bounded date range | `calendar:read` |
| `djys_list_bookings` | List booking summaries with bounded filters | `bookings:read` |
| `djys_get_booking` | Read one booking summary | `bookings:read` |
| `djys_list_tasks` | List bounded task summaries | `tasks:read` |
| `djys_get_planning_context` | Read approved planning fields for one booking | `planning:read` |

Planned mutation tools are `djys_update_lead`, `djys_update_booking`, `djys_create_task`, `djys_update_task`, and `djys_update_planning`. They remain disabled until they call the same validated, transactional command services as the private dashboard; the MCP layer must not duplicate business-state transitions in raw SQL.

## UX Flows and API Architecture

No flow needs a custom view: each input is naturally conversational and every result fits a compact list or object.

**Review pipeline:** call `djys_list_leads`, then optionally `djys_get_lead` with a returned stable ID.

**Review the schedule:** call `djys_list_calendar` for a bounded date range or `djys_list_bookings` for booking-state filters, then optionally `djys_get_booking`.

**Review work:** call `djys_list_tasks` with bounded status/assignee filters.

**Review event readiness:** call `djys_get_planning_context` with a booking ID. Only submitted questionnaire status, confirmed/completed timeline items, and approved music requests are returned; freeform notes and raw questionnaire responses are excluded.

All tools return `structuredContent` plus a short text summary. Read tools are annotated read-only, non-destructive, idempotent, and closed-world. Tools are filtered during discovery by current role capabilities and re-authorized at call time.

## Role Model

- MCP permissions derive from the application's shared `lib/authorization.ts` staff policy; the MCP layer does not maintain a second independent role policy.
- `owner`: all initial reads and, after canonical command integration, all allowlisted mutations plus token administration.
- `manager`: all initial reads and bounded operational updates, but no token or staff administration.
- `sales`: lead/calendar/booking/task reads and the corresponding shared-policy mutations after canonical command integration.
- `operations`: calendar/booking/task/planning reads and corresponding shared-policy mutations after canonical command integration.
- `content`: task reads only.
- `staff`: calendar/booking/task/planning reads, with staff task results scoped to the caller's own assignments.
- Unknown roles, inactive staff, or missing role records receive no capabilities.

## Integration and Acceptance Criteria

1. Add the isolated MCP route handler and D1 security migration.
2. Mount the handler at `/api/mcp` in both the Sites route and Worker entry point without disturbing the existing Vinext and media routes.
3. Apply the migration before enabling token provisioning.
4. Connect a private owner UI, if desired, to the owner-only token endpoint; the secure API foundation already writes only token hashes and returns plaintext once.
5. Provide `MCP_TOKEN_PEPPER` as a production secret; no development default is permitted.
6. Verify protocol initialization, tool discovery, authenticated reads, filtered capabilities, revocation, expiry, inactive staff, rate limits, injection resistance, idempotency storage, redacted audits, and no-demo behavior.
7. Only enable mutations after they are wired to canonical transactional command services and pass permission/state-integrity tests.
