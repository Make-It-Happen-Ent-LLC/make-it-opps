# ExecPlan 03: Canonicalize Repository Documentation

This ExecPlan is a living document. Update `Progress`, `Surprises & Discoveries`, and `Decision Log` as each milestone completes in accordance with `.agent/PLANS.md`.

## Purpose / Big Picture
Align every Markdown document in the repository with the un-gated `ee395061a` Next.js 16 + Clerk + Neon PostgreSQL 18 + Cloudflare R2 (S3 HTTPS) + Vercel Eve architecture so zero stale references to ChatGPT Sites, D1 `DB`, Worker `FILES`, or temporary PR #4 migration logs remain.

## Progress
- [x] (2026-12-20 11:20 UTC) Milestone 1: Rewrite root `README.md`, `SPEC.md`, and `DESIGN.md` (folding in Tailwind v4 `@theme inline`, shadcn `components/ui/*`, `@ui-sdk/react`, `@json-render/react`, and `InquiryRecordsTable` attribution).
- [x] (2026-12-20 11:21 UTC) Milestone 2: Promote `docs/REALTIME.md` and `docs/EVE_AGENTS.md` from `docs/migration/`, and delete obsolete `docs/migration/*` and `docs/AUTH_MIGRATION_MAP.md`.
- [x] (2026-12-20 11:22 UTC) Milestone 3: Update `docs/DATA_MODEL.md` (35 tables), `docs/SECURITY_AND_PRIVACY.md`, `docs/INTEGRATIONS.md`, `docs/FEATURE_MATRIX.md`, `docs/OPERATIONS_RUNBOOK.md`, `docs/VERIFICATION.md`, `docs/LAUNCH_CHECKLIST.md`, and `private-assets/README.md`.

- 2026-12-20 11:20 UTC — Rewrote the quickstart, product contract, feature matrix and design reference.

- 2026-12-20 11:21 UTC — Promoted Realtime and Eve references with current authorization, renewal, provider and tool contracts. Removed superseded migration artifacts.

- 2026-12-20 11:22 UTC — Documented 35 tables and the retry index, scoped roles, private assets, integrations, recovery and release checks. Updated package references and the Rooms decision guide.

## Acceptance

The documentation scan returned no matches and all 35 schema tables are listed. The structural gate, npm audit, 250 tests with typecheck and lint, Eve manifests (3 customer tools and 4 operations tools), and a build with empty database and Clerk variables passed. Live inference and provider configuration remain outside these checks.

## Surprises & Discoveries
- The design history recorded the final Records Table adaptation after the initial catalog review. Asset tests still read docs/drive-assets-rc.json.

## Decision Log
- Credit the integrated 21st.dev adaptation and retain the provenance ledgers. Separate offline compile checks from requests to live providers.
- **Decision:** Keep media provenance JSON ledgers (`docs/drive-assets-rc.json`, `docs/launch-media-2026-11-04.json`, `docs/media-manifest.json`, etc.) if referenced by active asset tests, while deleting obsolete prose migration logs in `docs/migration/`.
  **Rationale:** Preserves media rights traceability without confusing engineers or coding agents about the runtime stack.

## Plan of Work

### Milestone 1: Root Documentation (`README.md`, `SPEC.md`, `DESIGN.md`)
1. Rewrite `README.md` with quickstart instructions for Node 26, `npm ci`, `.env.local` (from `.env.example`), Drizzle Postgres migrations (`drizzle/neon/`), `npm run dev`, `node scripts/verify-pristine.mjs`, `npm run verify`, `npm run verify:eve`, `npm run verify:omniroute`, and `npm run build`.
2. Rewrite `SPEC.md` and `docs/FEATURE_MATRIX.md` covering `CinemaHome`, the 7 editorial destinations, `CompactPublicInquiry`, categorized `Field Notes`, `RoomsBookingAssist` (`@json-render`), Clerk subject-bound auth, the 14-view Command Center, `/admin/realtime`, `/admin/site-editor`, `/admin/lead-finder` (Firecrawl), the 8-tab Client Portal, and the dual Eve agents.
3. Fold `docs/migration/DESIGN_SYSTEM.md` into `DESIGN.md` (documenting `app/design-tokens.css` `@theme inline`, `Barlow Condensed` + `Manrope` + `MIH Instrument Serif` / `Instrument Sans` / `DM Mono`, shadcn `components/ui/*`, `@ui-sdk/react`, and 21st.dev `InquiryRecordsTable` attribution).

### Milestone 2: Promote Subsystem Specs & Remove Stale Migration Logs
1. Create clean, permanent `docs/REALTIME.md` (from `docs/migration/NEON_REALTIME_ARCHITECTURE.md`) and `docs/EVE_AGENTS.md` (from `docs/migration/EVE_AGENTS.md` + `OMNIROUTE_LIVE_HANDOFF.md`, documenting all 3 customer tools + 4 operations tools including `find_businesses`).
2. `git rm -rf docs/migration docs/AUTH_MIGRATION_MAP.md`.

### Milestone 3: Update Core Operational & Security Docs
1. Update `docs/DATA_MODEL.md` to document all 35 PostgreSQL tables in `db/neon-schema.ts` (including `clerk_user_id` columns, `eve_session_owners`, `site_editor_documents`, `site_editor_history`, and `audit_command_retry_unique`).
2. Update `docs/SECURITY_AND_PRIVACY.md` (Clerk `proxy.ts` + server `auth()`, `DJYS_BOOTSTRAP_OWNER_SUBJECT`, salted Neon rate limits, sealed Realtime queries, R2 S3 private streaming, Firecrawl PII stripping, and `@json-render` catalog lock).
3. Update `docs/INTEGRATIONS.md`, `docs/OPERATIONS_RUNBOOK.md`, `docs/VERIFICATION.md`, `docs/LAUNCH_CHECKLIST.md`, and `private-assets/README.md` to reference Vercel Environment Variables, Neon branches, and `/api/admin/assets` R2 uploads.

## Validation & Acceptance
- `! git grep -nE "ChatGPT Sites|vinext|drizzle-orm/d1|oai-authenticated|chatgpt\.site" -- README.md AGENTS.md SPEC.md DESIGN.md docs/ARCHITECTURE.md docs/DATA_MODEL.md docs/SECURITY_AND_PRIVACY.md docs/INTEGRATIONS.md docs/OPERATIONS_RUNBOOK.md docs/VERIFICATION.md docs/R2-STORAGE.md private-assets/README.md` succeeds.
- `node scripts/verify-pristine.mjs`, `npm run verify`, `npm run verify:eve`, and `npm run build` all exit `0`.
