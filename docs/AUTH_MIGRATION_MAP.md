# DJ YS authentication and authorization migration map

Source: ChatGPT Site commit `37a196cc0201c342d6b51f8101855a90e014fc82`. This is an implementation contract for the new application, not evidence that an identity provider or backend has been provisioned.

## Identity and trust

| Current behavior | Migration requirement |
| --- | --- |
| Sites supplies authenticated email and optional encoded name via trusted server request headers; `app/chatgpt-auth.ts` reads them. | Replace with server-verified provider sessions and a stable provider subject. Never trust browser-supplied `oai-authenticated-*`, email, role, or group headers on Vercel. |
| Auth pages redirect unauthenticated users to Sites sign-in, retaining a checked local `return_to`. | Implement provider sign-in/sign-out and preserve a same-origin relative return path; reject protocol-relative and auth callback loops. |
| Admin access is an `ADMIN_EMAILS` allowlist or an active `staff_members` email match. An allowlisted email is upserted as owner when D1 is available; it remains an emergency owner boundary when D1 fails. | Use a verified email only for a tightly controlled initial bootstrap or invitation claim; map to a stable identity subject. Authorize each request server-side against active membership and role. Bootstrap owner identities explicitly; require an independent recovery procedure and test failure behavior. Do not grant ownership through an unverified email. |
| Portal membership is matched by normalized email and `client_group_id`; invited, active, accepted are accepted by `getPortalMembership`. The first use of an invited record transitions it to accepted with an audit event. | Invite the verified email, bind the stable subject only on verified acceptance, and atomically transition `invited` to `accepted` with an audit event. A revoked membership must deny access immediately. Resolve duplicate email identities and account recovery explicitly. |
| Sites subject identifiers are Site-scoped; existing business tables rely on email rather than provider subject. | No automatic linkage by an unverified claim. New provider subjects are new identities; use verified-email invitation claims or explicit owner-approved account linking. Since records need not be migrated, seed only explicitly designated owners and issue fresh client/staff invitations. |

## Staff permissions

`lib/authorization.ts` is the authoritative source. Unknown roles deny all capabilities. Preserve role checks for every server request and the original `canRunAdminCommand` command-to-capability mapping.

| Role | Snapshots | Mutations |
| --- | --- | --- |
| owner | sales, operations, finance, content, system, team | All listed capabilities, including integration.configure and staff.manage. |
| manager | sales, operations, finance, content, system, team | Lead, event, task, proposal, booking create/write, payment reconciliation, portal, live schedule/check-in, content, package, automation. No integration.configure or staff.manage. |
| sales | sales | Lead, event, task, proposal, booking create. |
| operations | operations | Event, task, booking write, portal, live schedule/check-in. |
| content | content | Task and content publication. |
| staff | operations | Task and live check-in. |

Snapshot projection also filters data by capability; booking finance details are removed for non-finance viewers. Export requires one of the applicable snapshot capabilities in the source mapping; retain the exact per-export mapping rather than granting all exports to any staff user. Staff management and private brand-archive upload are owner-only; private brand-archive read requires `snapshot.content`.

## Client portal and document policy

- Roles: `client`, `partner`, `planner`, `parent`. Client, partner and planner can add music, save questionnaires, send messages and change timeline status. Parent can add music and send messages only. Unknown roles deny.
- A portal action is bound to its booking's client group and to the current user's valid membership. Group/booking IDs supplied by a client are never authorization.
- Planner must not receive payment amounts, balances, payment schedules, or financial document metadata/bytes. The current implementation permits financials for client, partner and parent; preserve that rule unless changed by the owner. Document visibility is `all`, matching role, or `client` for financial-capable roles, subject to financial-document restrictions.
- Subtle current behavior: `invited` can enter the portal by being atomically accepted on first authenticated use, but direct document download requires `accepted` or `active`. Implement this transition before allowing downloads, and deny revoked or unrelated group memberships.
- Staff document download requires `portal.manage`; financial document download additionally requires `snapshot.finance`. File bytes and metadata must use the same policy. Store private objects in a private bucket; use short-lived scoped delivery or authorized streaming after authorization, never a permanent public URL.
- Uploads currently require `portal.manage`, limit files to 15 MiB, validate media type and visibility, record document metadata and audit, and delete the object when metadata persistence fails. Recreate these invariants with the chosen backend.

## Non-user credentials and public flows

- Public inquiry and guest-list flows remain public but must retain validation, rate limits, idempotency and server-owned business rules.
- Stripe webhooks use signature verification. Contract webhooks use an authorization secret. Calendar feeds support their own token or authorized staff. Migrate these as separate machine identities, not browser sessions; rotate and scope secrets in the new project.
- MCP uses bearer tokens, scoped capabilities, token lifecycle, rate limits, idempotency, and audit code under `lib/mcp/`; inspect and preserve it separately. Never transfer existing raw tokens to the new project.
- Proposal response links use token-based access: preserve one-way token handling, expiry/replay and scoped-action semantics only after verifying the original route and tests. Do not assume provider login substitutes for the token.
- Keep original audit actor/action/entity records and idempotency/concurrency controls for protected changes. Do not migrate production secrets into source or committed environment files.

## Implementation and verification gate

1. Select a provider and backend; define stable user IDs, verified-email bootstrap/invites, staff roles, group-scoped portal memberships, document metadata, and audit/event records. Configure separate dev, preview, and production secrets.
2. Create a centralized server-only identity adapter, preserve capability functions and projections, and enforce authorization on pages, route handlers, server functions, storage and exports. Deny on missing session, unknown role, inactive member, missing group, or unavailable authorization data except for a deliberately designed and tested owner recovery path.
3. Test real provider sessions and every role with allowed and forbidden operations, cross-group access, invite/accept/revoke, verified vs unverified emails, planner finance, direct file access, expiring URLs, audit integrity, webhooks, MCP scopes, and safe redirects. Test signed-out and malformed tokens. Use synthetic data.
4. Do not enable production access or claim migration complete until authenticated end-to-end tests pass and private asset storage permissions are verified. Existing production records do not need migration, but media and private archive assets do.

## Storage status

Tracked media lives in the private repository at `https://github.com/mplsjohnnycage/dj-ys-sites-migration/tree/main/public`. The Sites-hosted R2 bucket is the `FILES` binding; its bucket name, provider account, URL, actual inventory and contents have not been exposed by the Sites connector. The separately connected Cloudflare account lists four other buckets and does not establish ownership of the Sites bucket. Source documentation claims 87 rights-review objects under `brand-archive/`, but this has not been confirmed by listing it. Other private `documents/` objects may exist. The existing authorized asset-list and download routes require a real signed-in user with `snapshot.content`; a Sites service bypass token is not user identity. Export both relevant prefixes only through actual authorized access, preserve metadata and checksums, and keep private.
