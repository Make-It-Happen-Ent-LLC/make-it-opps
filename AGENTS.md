# DJ YS Engineering & Agent Contract

Unified public website (`CinemaHome` + 7 editorial destinations), Field Notes journal, client planning portal, operator Command Center, Lead Finder, and Vercel Eve dual-agent workspace for **DJ YS (Jordan Townsend)** and **Make It Happen Entertainment**.

## Stack & Runtime Baseline
- **Runtime & Framework:** Node.js 26 (`.node-version`, `engines.node >= 24.0.0`), Next.js 16.4.5 (App Router, root `proxy.ts`), React 19.2.6, TypeScript 5.9 on Vercel.
- **Identity:** Clerk (`@clerk/nextjs`) via `proxy.ts` (`clerkMiddleware()`) and server `await auth()` / `await currentUser()`. Privileges bind strictly to immutable Clerk `userId` (`user_...`), never email headers.
- **Database & Realtime:** Neon PostgreSQL 18 (`db/neon.ts` using `postgres` with `prepare: false`; 35 tables in `db/neon-schema.ts`; migrations in `drizzle/neon/`) + Neon Realtime (`@neon/realtime`, `@neon/realtime-react`).
- **Private Storage:** Cloudflare R2 over S3-compatible HTTPS (`@aws-sdk/client-s3` with `forcePathStyle: true`, `DJYS_STORAGE_PROVIDER=r2`) or Neon Object Storage (`lib/private-storage-config.ts`, `lib/neon-storage.ts`).
- **AI & Generative UI:** Vercel Eve (`eve` 1.0.0-rc.3: 3 customer tools, 4 operations tools) via OmniRoute (`@ai-sdk/openai-compatible`), AI SDK 7 `experimental_decide` (`ai`), Firecrawl (`@mendable/firecrawl-js`), and catalog-locked `@json-render/core` + `@json-render/react`.

## Context & Plan Routing
1. Execution protocol for multi-step work: `.agent/PLANS.md`
2. Active phase specs (execute in order): `docs/exec-plans/active/`
3. Package API rules & environment contract: `docs/TECH_STACK_AND_ENV.md`
4. System topology & RBAC boundaries: `docs/ARCHITECTURE.md`
5. Brand, Tailwind v4 `@theme inline`, and UI rules: `DESIGN.md` and `.agents/product-marketing.md`

## Hard Invariants (Never Violate)
- **Zero Legacy Cloudflare Runtime:** Do not use or reintroduce Cloudflare Workers (`cloudflare:workers`), D1 (`drizzle-orm/d1`, `drizzle-orm/sqlite-core`), R2 Worker bindings (`FILES`), Wrangler, Vite, Vinext, or `oai-authenticated-*` headers. Cloudflare R2 is accessed **only** via `@aws-sdk/client-s3` HTTPS.
- **Build Without Secrets:** `npm run build` runs in CI with `DATABASE_URL` and Clerk keys unset. Never call `getNeonDb()`, `readPrivateStorageConfig()`, or `resolveOmniRouteConfig()` eagerly in Next.js module top-level scope when disabled.
- **Subject-Bound RBAC & Finance Redaction:** Ownership requires `DJYS_BOOTSTRAP_OWNER_SUBJECT`. Staff roles require matching `clerk_user_id` + verified email in `staff_members`. Portal invites claim `clerk_user_id` atomically on first sign-in. Strip all financial fields and financial documents (`contract`, `invoice`) from non-finance staff and the `planner` portal role.
- **Transactional Audits & Idempotency:** Every Postgres mutation must write its `audit_events` row inside the same `db.transaction(...)` and honor `submissionKey` replay protection (`audit_command_retry_unique`).
- **Private Storage Only:** Never enable public R2 bucket URLs. Validate MIME/size (`<= 15 MB`), stream downloads through authorized Next.js Route Handlers with `cache-control: private, no-store`, and delete orphaned S3/R2 keys if DB persistence fails.
- **Commercial & Time Boundaries:** Inquiries and Eve chats never promise date availability or binding prices. Proposal totals are server-owned integer USD cents from active `packages`. Card data never touches this app (Stripe/contract webhooks reconcile external providers). Business scheduling uses `America/Chicago` (`lib/business-time.ts`).
- **Eve Isolation:** Both Eve agents must keep `defaultTools: false`, `tool: false`, `uploadPolicy: "disabled"`, `eve_session_owners` per-session ACL enforcement, and `approval: always()` on `submit_inquiry` and `draft_proposal`.
- **Gate Integrity:** Never weaken or edit `scripts/verify-pristine.mjs` or `tests/neon-*.test.mjs` to force a green check. Never copy Production secrets into Preview or `.env*`.

## Verification Commands (Must Pass Before Every PR)
- `node scripts/verify-pristine.mjs` — Structural check (zero D1/Worker/Vinext/branch-lock remnants; R2 S3 intact)
- `npm run verify` — Runs `typecheck` (`tsc --noEmit`), `lint` (ESLint v9), and `test` (PGlite Postgres + unit suite)
- `npm run verify:eve` — Compiles Customer (3 tools) & Operations (4 tools) Eve manifests
- `npm run build` — Native Next.js 16 production build (must succeed with zero env secrets)
