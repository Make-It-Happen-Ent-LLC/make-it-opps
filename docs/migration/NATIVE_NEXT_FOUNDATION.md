# Native Next.js + Clerk migration foundation

Status: staging foundation, NOT a completed production migration.

## Verified in isolated checkout

- Source is the prepared DJ YS migration repository, with the original ChatGPT Sites source available separately in the prepared Sprite.
- The standard Vercel build is now native Next.js 16 (Turbopack). The legacy Sites/Vinext scripts are retained under explicit :sites names for inspection.
- The Cloudflare Worker-only bindings are no longer eagerly imported during Next.js build. When D1/R2 are unavailable, protected data/storage operations fail closed rather than returning fabricated results.
- Identity now comes from verified Clerk server sessions and a verified primary email; the original user-asserted Sites headers are not trusted.
- Owner bootstrap is locked to a configured exact Clerk subject via DJYS_BOOTSTRAP_OWNER_SUBJECT. All other privileged roles are denied until the replacement database has subject-bound memberships.
- Clerk sign-in/sign-up/sign-out routes and Next.js proxy are installed, with development keys stored in ignored .env.local, not in Git.
- npm run test:next: 8 passing tests.
- npm run typecheck: passed.
- npm run build: passed; native Next routes generated.
- HTTP smoke tested: homepage 200, sign-in 200, favicon 200, /admin and /portal 307 to sign-in, /api/admin/snapshot 401 even with forged Sites identity headers, /api/mcp 503 while backend is unconfigured.
- All pre-existing public and media-source files remain tracked and unmodified.

## Known limitations (not safe for public cutover)

- Relational application calls still rely on D1. Neon PostgreSQL is the selected target; its separate 32-table Drizzle schema and migration are prepared and tested, but application queries are not ported and the production database has not been provisioned.
- Private files still rely on the Sites R2 FILES binding. Transfer required private objects to an isolated, authenticated backend storage bucket after an authorized inventory.
- MCP DB operations, public inquiries, guest-list registration, admin commands, portal workflows, financial downloads, proposal transitions, and webhooks still require backend porting and end-to-end verification.
- Clerk setup currently uses temporary development credentials. Do not use these as production credentials or expose them through Git.
- Staff and portal membership lookups must be bound to the provider subject, not simply to matching email. Do not re-enable email-derived role bootstrap.
- The legacy Sites npm run verify suite reports 112/129 passing and 17 failing in this port branch; several failures assert original Sites identity and Worker behaviors. Original handoff documented 16 failures before migration. This is not a passing full compatibility suite.
- Vercel preview success is only a build/host check, not functional parity.

## Deployment gate

Do not merge to the main release or cut over the production site until: backend migrations and permissions are applied; public writes and idempotency work; role/membership audits and cross-group tests pass; private asset storage is authorized; Clerk real sessions are verified; and authenticated mobile/desktop end-to-end tests and Vercel preview are green.

## Provisioning and preview follow-up (November 3, 2026)

- Supabase returned a quoted project price of $0/month but rejected new project creation: the connected organization's owner has already reached the two-active-free-project cap. No unrelated Supabase projects were paused, deleted, upgraded, or reused. Managed database provisioning remains blocked until a distinct eligible organization or account is available, or an explicit paid-plan decision is made.
- Preview-only, temporary Clerk development credentials were added to the dedicated DJ YS Vercel project's Preview environment; no production configuration was changed. Replace these with claimed, durable credentials before any production rollout.
- Vercel's Git-triggered preview of PR #4 was BLOCKED because its first commit used an unmapped Sprite author. A subsequent commit will be authored with the actual GitHub `mplsjohnnycage` account. A Vercel deploy can alternatively use the connected Vercel account via CLI without a Git-triggered job.
- `.vercelignore` excludes all local secrets, accountless Clerk state, generated runtime caches, and original source-only media. Tracked `public/` media remains included in deployments; `media-source/` remains preserved in Git.

## Neon PostgreSQL schema preparation (November 3, 2026)

- Backend decision changed from Supabase to Neon PostgreSQL: Supabase organization cannot add a third active free project. No Supabase assets were changed.
- Preserved the legacy D1 schema and generated a **separate PostgreSQL Drizzle schema** at `db/neon-schema.ts` and migration under `drizzle/neon/`. The 32 table names and all existing database column names are retained, including financial data represented as integer cents.
- `staff_members.clerk_user_id` and `portal_memberships.clerk_user_id` were introduced with subject uniqueness indexes. These columns must be populated only from a verified Clerk session and an approved staff or invitation claim; matching email alone must never grant privileges.
- Generated `drizzle/neon/0000_past_molten_man.sql` using `npx drizzle-kit generate --config drizzle.neon.config.ts`. Verified Drizzle migration journal and three execution tests using an isolated PGlite PostgreSQL engine: table creation and timestamps, per-user/group identity uniqueness, and command retry idempotency. Tests do not touch production.
- `db/neon.ts` provides a **separate server-only database client** using `DATABASE_URL`, TLS, transaction-pooler-compatible settings, and no default/fallback project. Existing D1-backed routes were **not** silently redirected: transaction semantics, authorization, and rate limits require intentional porting and regression tests.
- The dedicated Neon Vercel marketplace resource is still **not created**. Vercel requires human acceptance of third-party marketplace terms: https://vercel.com/johnnyc/~/integrations/accept-terms/neon?source=cli . Retrying the free-plan install before acceptance is rejected. Do not accept a paid plan, or provision a project in a different workspace.
- The existing native Next.js preview was deployed directly using authenticated Vercel CLI and is `READY` at https://dj-ys-sites-migration-e0ss0zl2c-johnnyc.vercel.app. It remains protected by Vercel Authentication. Production aliases were not modified.

**Next gates:** accept Neon integration terms; create and link the free preview database; deploy the schema only to that dedicated database; port D1 SQL and file storage; implement subject-bound staff/portal membership claiming and revocation; complete authenticated and transaction-level E2E before production.

## Neon Realtime / native intake implementation (November 4, 2026)

- The isolated DJ YS Neon free project has 32 migrated application tables, a verified live PostgreSQL connection, enabled Realtime, and the private `dj-ys-private` bucket. Neon services are configured only on the migration project's Preview environment.
- `/api/inquiries` now uses a Neon transaction with six related CRM/audit records when `DATABASE_URL` is set, with submission-key replay protection and an atomic per-window rate limiter. The original Cloudflare Worker/D1 path is preserved when no Neon URL is present; failed Neon writes never fall back to D1.
- `/admin/realtime` is a protected staff-only read-only inquiry view. `POST /api/admin/live-inquiries` requires a server-verified Clerk session and `snapshot.sales` capability before issuing a short-lived sealed live SQL query. The client receives the WSS endpoint and query capability, never the database connection or Realtime sealing secret. Query renewal repeats authorization.
- Context7 and official Neon guides confirm query sealing, Realtime React SDK, dynamic live SQL, optimistic mutations and storage branching. See `docs/migration/NEON_REALTIME_ARCHITECTURE.md` for feature-by-feature decisions and documentation links.
- This does not restore unfinished client portal, admin command, finance, guest list, MCP, or private asset flows. Do not merge to production until their independent end-to-end tests pass. Existing development Clerk keys remain temporary.
