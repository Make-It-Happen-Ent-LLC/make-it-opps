# DJ YS Engineering & Agent Contract

Unified public website (`CinemaHome` + 7 editorial destinations), Field Notes journal, client planning portal, operator Command Center, Lead Finder, DJ Booth Cue Sheet, and Vercel Eve dual-agent workspace for **DJ YS (Jordan Townsend)** and **Make It Happen Entertainment**.

## Start here — same contract for every harness
- Canonical repository: `Make-It-Happen-Ent-LLC/make-it-opps`; permanent integration branch: `preview` (default); permanent release branch: `production`. Existing deployed production still tracks legacy `v2-trunk` until an explicitly approved release-target migration. Never work directly on legacy `main`, `v2-trunk`, or permanent branches.
- From a clean clone: `npm run factory:bootstrap`. It checks the repository/runtime and installs the locked dependencies. No provider credentials or paid worker required.
- Read [the factory operating contract](docs/AGENT-FACTORY.md) before claiming or editing. Use a unique task branch/worktree from current `preview`; do not overwrite another agent’s work.
- `npm run factory:verify` is the same local and CI acceptance path. Keep all existing mechanical gates intact.
- Open a PR to `preview`, with exact SHA and test/visual evidence; required GitHub CI + Vercel CI must both pass. Never bypass protection, launch sandboxes, activate paid inference, or deploy without authorized scope/budget. The PR is the handoff, not a chat summary.

- **Task contract:** read [OS-TARGET.json](OS-TARGET.json) and [OS implementation](docs/OS-IMPLEMENTATION.md). Issue #104 is the governed foundation bootstrap; #87–#103 are the product tasks. Every task has explicit dependency issue references, actions, owner scope and acceptance checks. `task:blocked` is not claimable; no new task without a trusted exclusive lease and verified prerequisites. Port provisioning must return a scoped receipt before provider work. Until the claim controller is verified, coordinate local work explicitly and do not launch automatic workers.
- **UI action parity:** use pinned UI SDK core/react and its installed documentation; every business control has a registered typed operation with shared server authorization, Neon transaction, audit and receipt. UI/Eve/MCP all call the same operation. Real Neon Realtime updates and provider readback must be tested in an isolated environment. No direct DB writes from browser/Eve; no fake cursor or mock business state.

## Stack & Runtime Baseline
- **Runtime & Framework:** Node.js 26 (`.node-version`, `engines.node >= 24.0.0`), Next.js 16.4.5 (App Router, root `proxy.ts`, `cacheComponents`, `next/og`), React 19.2.6, TypeScript 5.9 on Vercel.
- **Identity:** Neon Auth (`@neon/auth`, Managed Better Auth) via `proxy.ts`, `lib/auth/server.ts`, and server `auth.getSession()`. Privileges bind strictly to the immutable Neon Auth user id, never email headers. The existing `clerk_user_id` columns store that provider subject.
- **Database & Realtime:** Neon PostgreSQL 18 (`db/neon.ts` using `postgres` with `prepare: false`; `db/neon-schema.ts`; migrations in `drizzle/neon/`) + Neon Realtime (`@neon/realtime`, `@neon/realtime-react`).
- **Private Storage:** Cloudflare R2 over S3-compatible HTTPS (`@aws-sdk/client-s3` with `forcePathStyle: true`, plus `@aws-sdk/s3-request-presigner` in Track B, `DJYS_STORAGE_PROVIDER=r2`) or Neon Object Storage.
- **AI & Generative UI:** Vercel Eve (`eve` 1.14.0: 3 customer tools, 4 operations tools) via Vercel AI Gateway (project OIDC), AI SDK 7 `experimental_decide` (`ai`), Firecrawl (`@mendable/firecrawl-js`), and catalog-locked `@json-render/core` + `@json-render/react`.

## Context & Plan Routing
1. Execution protocol for multi-step work: `.agent/PLANS.md`
2. Active phase specs (execute sequentially in two tracks):
   - **Track A — Pristine Foundation:** plans 01–03 in `docs/exec-plans/completed/`
   - **Track B — Flagship Upgrade & Polish:** `04-performance-css-debloat-cache-components.md` -> `05-presigned-r2-music-deck-dynamic-og.md` -> `06-realtime-ssr-booth-cuesheet-playlist-import.md` -> `07-commercial-links-cmdk-automations-e2e.md`
3. Package API rules & environment contract: `docs/TECH_STACK_AND_ENV.md`
4. System topology & RBAC boundaries: `docs/ARCHITECTURE.md` and `docs/R2-STORAGE.md`
5. Brand, Tailwind v4 `@theme inline`, and UI rules: `DESIGN.md` and `.agents/product-marketing.md`

## Hard Invariants (Never Violate)
- **Zero Legacy Cloudflare Runtime:** Do not use or reintroduce Cloudflare Workers (`cloudflare:workers`), D1 or Drizzle SQLite adapters and schemas, R2 Worker bindings (`FILES`), Wrangler, Vite, Vinext, or legacy user identity headers. Cloudflare R2 is accessed **only** via AWS S3 SDK HTTPS.
- **Build Without Secrets:** `npm run build` runs in CI with `DATABASE_URL` and Neon Auth settings unset. Never call `getNeonDb()`, `readPrivateStorageConfig()` eagerly at module top-level when unconfigured.
- **Subject-Bound RBAC & Finance Redaction:** Ownership requires `DJYS_BOOTSTRAP_OWNER_SUBJECT`. Staff roles require matching `clerk_user_id` + verified email in `staff_members`. Portal invites claim `clerk_user_id` atomically on first sign-in. Strip all financial fields, external payment/signing links, and financial documents (`contract`, `invoice`) from non-finance staff and the `planner` portal role.
- **Transactional Audits & Idempotency:** Every Postgres mutation must write its `audit_events` row inside the same `db.transaction(...)` and honor `submissionKey` replay protection (`audit_command_retry_unique`).
- **Private Storage Only:** Never enable public R2 bucket URLs. Stream or presign (`<= 120s` TTL) downloads only after role & visibility checks, with `cache-control: private, no-store`, and clean up orphaned S3/R2 keys on DB failure.
- **Commercial & Time Boundaries:** Inquiries and Eve chats never promise date availability or binding prices. Proposal totals are server-owned integer USD cents from active `packages`. Card data never touches this app. Business scheduling uses `America/Chicago` (`lib/business-time.ts`).
- **Eve Isolation:** Both Eve agents keep `defaultTools: false`, `tool: false`, `uploadPolicy: "disabled"`, `eve_session_owners` ACL enforcement, and `approval: always()` on `submit_inquiry` and `draft_proposal`.
- **Gate Integrity:** Never weaken or edit `scripts/verify-pristine.mjs`, `scripts/verify-flagship-polish.mjs`, or `tests/neon-*.test.mjs` to force a green check.

## Verification Commands
- `node scripts/verify-pristine.mjs` — Track A structural gate (zero D1/Worker/Vinext/branch-lock remnants)
- `node scripts/verify-flagship-polish.mjs` — Track B flagship polish gate (run after ExecPlans 04–07)
- `npm run verify` — `typecheck` (`tsc --noEmit`) + `lint` (ESLint v9) + `test` (PGlite Postgres & unit suite)
- `npm run verify:eve` — Compiles Customer (3 tools) & Operations (4 tools) Eve manifests
- `npm run build` — Native Next.js 16 production build (zero env secrets required)

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
