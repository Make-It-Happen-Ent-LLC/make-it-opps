# DJ YS: Neon Realtime & platform capability decision

Status: **Preview implementation, not production cutover.** Verified November 4, 2026 using Context7 (`/websites/neon`) and current Neon documentation.

## Deployed isolated infrastructure

- Dedicated Neon Free project: `silent-bread-61306809`; default branch `br-lucky-pond-bclocb6f` (`neondb`), PostgreSQL 18.
- Drizzle migration applied once. 32 DJ YS schema tables; tested in PGlite and checked on the actual Neon endpoint.
- Realtime enabled on the dedicated branch. Allowed origins: the specific verified Vercel Preview URL and local development; **not** wildcard origins. Update allowed origins when preview URL changes.
- Private `dj-ys-private` Neon Object Storage bucket created, with no public read access. No customer assets uploaded yet.
- Preview-only Vercel environment: pooled `DATABASE_URL`, server-only `NEON_REALTIME_SECRET`, `NEON_REALTIME_URL`, and a distinct random `RATE_LIMIT_SALT`. These are not committed. Production environment remains untouched.

## Why this architecture

**Clerk** stays the external session identity provider. Keep the existing verified-subject owner bootstrap while implementing actual staff and client membership claiming, revocation, and role checks. Do not add Neon Managed Better Auth just because it exists. The client cannot derive roles from email or request headers.

**Server-side Drizzle/Postgres** remains the write path. The public inquiry endpoint routes to Neon only when a dedicated `DATABASE_URL` is configured; no D1 fallback follows a Neon failure. Writes create the contact, client group, lead, attribution, task, and audit row atomically; the submission key is unique to handle retries. A server-side salted database rate limiter applies independently of the client. Keep the legacy Worker code only as compatibility for the original runtime.

**Realtime** is currently in public beta. We use `@neon/realtime` and `@neon/realtime-react` for read-only live inquiry projections with a hard-coded bounded SQL query (`LIMIT 50`), a stable row primary key, server-only query sealing, capability-gated sales access, and subscription renewal. The browser gets a sealed query and a WSS endpoint, not SQL, Neon DB credentials, or a sealing secret. Admin page: `/admin/realtime`; sealing endpoint: `POST /api/admin/live-inquiries` (private no-store response). No arbitrary SQL or browser-side database client.

**Object Storage** is branch-aware S3-compatible storage. Use `dj-ys-private` for the old R2 protected-vault migration, but do not upload files or generate download URLs until server checks each booking's user membership, document visibility and rights. Branching storage doesn't replace ACL and tenant authorization.

## New features assessed, not reflexively enabled

| Capability | DJ YS decision | Reason |
| --- | --- | --- |
| Realtime live SQL and React hooks | Enable in preview | Useful for new leads, booking/guest status, ops dashboards. Beta: test reconnection, membership revocation, origin allowlist, streaming and limits before production. |
| Optimistic mutations / transaction IDs | Later, per workflow | Only after real write transactions and conflict/rollback tests. Do not make financial or contract confirmation optimistic. |
| Neon Object Storage + branch copy-on-write | Private bucket created | Appropriate for document/media store; migration and access checks still pending. |
| Neon Data API + JWT/RLS | Not enabled | Backend already runs via trusted Next.js. Evaluate only if direct client queries are needed, with explicit JWT/JWKS, GRANT and tenant-scoped RLS policies. |
| Managed Better Auth | Not enabled | Would duplicate Clerk and create a second identity source. |
| Neon Functions and object triggers | Investigate | Useful for thumbnails and uploads after the storage pipeline is verified. No automatic external work now. |
| Branch-per-preview environments | Planned | Use a stable mapping and verified Vercel integration before copying production-like data. |
| Stripe Data Pipeline | Evaluate after payment parity | Preview feature, not a replacement for verified payment webhooks without finance reconciliation. |
| AI Gateway / Lakebase Search | Not enabled | No necessary DJ YS use case established; AI Gateway may require a paid plan. |

## Verification gates

- [x] Schema parity, Postgres SQL migration, and stable subject uniqueness.
- [x] Dedicated Neon DB initialized and 32 tables verified.
- [x] Realtime enabled on the correct project and allowed origins constrained.
- [x] Private storage bucket exists.
- [x] Public Neon inquiry write unit/integration tests: idempotency, graph creation, rollback.
- [x] Atomic rate limit counter tests.
- [x] Realtime query-sealing tests and server-side permission checks.
- [ ] Authenticated preview E2E with claimed Clerk credentials, real user and role.
- [ ] Live browser subscription successfully receives a newly committed inquiry.
- [ ] Portal/booking/admin command SQL and webhook parity.
- [ ] Staff membership claim/revocation and cross-tenant privacy tests.
- [ ] Secure R2 private-media migration and Neon S3 integration.
- [ ] Full legacy compatibility review and independent release approval.

## Official documentation verified

- [Realtime overview](https://neon.com/docs/realtime/overview)
- [Realtime Next.js example](https://neon.com/docs/realtime/examples/nextjs)
- [Defining and sealing live queries](https://neon.com/docs/realtime/guides/queries)
- [Realtime subscriptions](https://neon.com/docs/realtime/guides/subscribing)
- [Realtime optimistic mutations](https://neon.com/docs/realtime/guides/mutations)
- [Object Storage](https://neon.com/docs/storage/overview)
- [Custom JWT authentication providers](https://neon.com/docs/data-api/custom-authentication-providers)
- [Data API security and RLS](https://neon.com/docs/data-api/access-control)
- [October 16, 2026 Realtime beta release](https://neon.com/docs/changelog/2026-10-16)
