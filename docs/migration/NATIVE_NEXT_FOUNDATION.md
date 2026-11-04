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

- Relational database calls still rely on D1. Supabase Postgres is the preferred migration target because the existing app uses a large relational Drizzle/SQL schema and transactional D1 operations. The migration has not been implemented or provisioned.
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
