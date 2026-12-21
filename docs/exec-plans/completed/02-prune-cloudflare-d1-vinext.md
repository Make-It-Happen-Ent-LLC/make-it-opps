# ExecPlan 02: Purge Cloudflare Workers, D1, Wrangler & Vinext (Keep R2 S3 HTTPS Only)

This ExecPlan is a living document. Update `Progress`, `Surprises & Discoveries`, and `Decision Log` as each milestone completes in accordance with `.agent/PLANS.md`.

## Purpose / Big Picture
Eliminate every remnant of the legacy ChatGPT Sites / Cloudflare Worker / D1 SQLite / Vinext runtime so `dj-ys-official` runs on a single, unambiguous **Next.js 16 + Clerk + Neon PostgreSQL 18 + Cloudflare R2 (via `@aws-sdk/client-s3` HTTPS) + Vercel Eve** architecture, clearing all devDependency security advisories and passing `node scripts/verify-pristine.mjs`.

## Progress
- [x] (2026-12-20 10:42 UTC) Milestone 1: Rewire `.github/workflows/ci.yml`, `package.json`, `tsconfig.json`, and `next.config.ts` off the Sites/Vinext harness.
- [x] (2026-12-20 10:50 UTC) Milestone 2: Collapse all `if (process.env.DATABASE_URL)` dual-path Route Handlers, pages, and `lib/` modules to Neon + R2 S3 only, and remove legacy D1-only `/api/mcp*` and `/signin-with-chatgpt` paths.
- [x] (2026-12-20 11:15 UTC) Milestone 3: Delete dead Worker/D1/SQLite/Vinext files, promote `drizzle.neon.config.ts` -> `drizzle.config.ts`, and uninstall the 8 Cloudflare/Vite/Vinext devDependencies.
- [x] (2026-12-20 11:15 UTC) Milestone 4: Pass `node scripts/verify-pristine.mjs`, `npm audit`, `npm run verify`, `npm run verify:eve`, and `npm run build`.

## Surprises & Discoveries
- The user authorized rewriting only `tests/neon-schema.test.mjs`; its replacement asserts all 35 tables and a frozen column-by-column baseline from the prior schema. The remaining Neon tests and all gate scripts remain unchanged.
- Windows cannot spawn the npm Eve `.cmd` shim via `execFileSync`; a platform adapter invokes the installed Eve Node CLI and passes the original arguments and results to the unchanged checker.
- The esbuild transitive dependency in Drizzle Kit required a scoped npm override to 0.25.x; `drizzle-kit check`, audit, typecheck, tests and build passed.
- Targeted Neon transaction, storage, RBAC, and auth suites passed during the route collapse. A Clerk test referred to the retired sign-in path and was updated to check the active sign-up path.
- Removing Worker types in milestone 1 exposes existing Worker/D1 TypeScript errors until milestones 2 and 3 remove those files. `npm run typecheck` exits 1 at this intermediate state; the focused SEO, navigation, and private storage tests pass (12/12).

## Decision Log
- **Decision:** Retain the database-configured check in admin authentication as a fail-closed guard for unconfigured environments; it has no D1 fallback.
  **Rationale:** It prevents an unavailable database from granting staff privileges.
- **Decision:** Make `verify:eve` environment assignment portable across Windows and Unix using Node, preserving the immutable checker.
  **Rationale:** The original shell assignment fails under Windows npm.
- **Decision:** Keep `lib/private-storage-config.ts`, `lib/neon-storage.ts`, and `tests/private-storage-config.test.mjs` intact, while removing `workers/public-media/` and `lib/public-media.mjs`.
  **Rationale:** Owner requirement is to retain Cloudflare R2 storage strictly via S3 HTTPS (`@aws-sdk/client-s3`) and remove all Cloudflare Worker/D1/Vinext code.
- **Decision:** Remove D1-bound `app/api/mcp/*`, `lib/mcp/*`, `tests/mcp-contract.test.mjs`, and `<McpAccessPanel />` in `AdminCommandCenter.tsx`.
  **Rationale:** `lib/mcp/*` is 100% coupled to `D1Database` and `cloudflare:workers`. Removing the dead D1 implementation leaves a clean slate if a native Neon MCP endpoint is desired later.

## Plan of Work

### Milestone 1: Rewire CI, `package.json`, `tsconfig.json`, and `next.config.ts`
1. Ensure `.node-version` (`26`), `.editorconfig`, `.gitattributes`, `CODEOWNERS`, and `.github/dependabot.yml` are present.
2. Update `.github/workflows/ci.yml` to run:
   - `npm ci`
   - `node scripts/verify-pristine.mjs`
   - `npm run verify`
   - `npm run verify:eve`
   - `npm run build`
3. In `package.json`:
   - Set `"engines": { "node": ">=24.0.0" }`.
   - Set `"lint": "eslint . --ignore-pattern .next --ignore-pattern .audit"`.
   - Set `"db:generate": "drizzle-kit generate --config drizzle.config.ts"`.
   - Consolidate `"test"` to run `node --experimental-strip-types --test` across all Neon/PGlite tests (`tests/neon-*.test.mjs`), auth/RBAC tests (`tests/clerk-identity.test.mjs`, `tests/authorization.test.mjs`, `tests/branded-sso.test.mjs`, `tests/agent-command-policy.test.mjs`), Eve/OmniRoute/Firecrawl tests (`tests/eve-*.test.mjs`, `tests/ui-sdk-eve.test.mjs`, `tests/omniroute-*.test.mjs`, `tests/firecrawl-leads.test.mjs`), storage/time/SEO tests (`tests/private-storage-config.test.mjs`, `tests/business-time.test.mjs`, `tests/portal-time-render.test.mjs`, `tests/seo.test.mjs`), and active UI/editorial tests (`tests/native-next-runtime.test.mjs`, `tests/design-system.test.mjs`, `tests/inquiry-records-table.test.mjs`, `tests/admin-readability.test.mjs`, `tests/booking-decision.test.mjs`, `tests/destination-booking.test.mjs`, `tests/site-editor.test.mjs`, `tests/vertical-editorial.test.mjs`, `tests/review-field-notes.test.mjs`, `tests/rooms-decision-assist.test.mjs`, `tests/rooms-shader-contract.test.mjs`, `tests/delta-layer-study.test.mjs`, `tests/live-music-preview.test.mjs`, `tests/integrated-review-navigation.test.mjs`, `tests/djys-career.test.mjs`, `tests/public-header.test.mjs`, `tests/public-header-render.test.mjs`).
   - Set `"verify": "npm run typecheck && npm run lint && npm run test"` and keep `"verify:next": "npm run test && npm run typecheck"` as a compatible alias.
   - Remove `"install:ci"`, `"validate:artifact"`, `"preflight"`, `"build:sites"`, `"dev:sites"`, `"start:sites"`, and `"db:generate:neon"`.
4. In `tsconfig.json`, remove `"types": ["@cloudflare/workers-types"]` and remove `"vite.config.ts"` and `"build/sites-vite-plugin.ts"` from `"exclude"`.
5. In `next.config.ts`, remove `import { publicMediaRewrites } from "./lib/public-media.mjs"` and remove the `rewrites()` method.
6. In `lib/public-seo.ts`, replace the default `https://dj-ys-official.mplsjohnnycage.chatgpt.site` fallback in `publicSiteUrl()` with `https://makeithappenentllc.com` (updating `tests/seo.test.mjs` if needed).

### Milestone 2: Collapse Dual-Path Routes & Remove D1 Fallbacks
Strip every `if (process.env.DATABASE_URL)` D1/R2 fallback and remove all imports of `@/db`, `@/db/schema`, `lib/audit`, `lib/rate-limit`, `lib/command-replay`, `lib/proposal-transition`, and `lib/guest-list-registration` across:
- `app/api/inquiries/route.ts` -> Unconditionally run `enforceNeonPublicRateLimit` + `persistNeonInquiry(getNeonDb(), data)` + `sendInquiryNotification`.
- `app/api/admin/command/route.ts` -> Delete the ~290-line D1 switch block; unconditionally return `runNeonAdminCommand(getNeonDb(), auth, parsed.data, new URL(request.url).origin)`.
- `lib/admin-data.ts` -> Delegate `getAdminSnapshot()` unconditionally to `getNeonAdminSnapshot()`.
- `lib/portal-data.ts` -> Re-export `PortalSnapshot` and delegate `getPortalMembership` / `getPortalSnapshot` unconditionally to `lib/neon-portal-data.ts` + `getNeonDb()`.
- `app/api/portal/command/route.ts` -> Unconditionally return `runNeonPortalCommand(getNeonDb(), user, parsed.data)`.
- `app/api/admin/assets/route.ts` & `app/api/admin/assets/[name]/route.ts` -> Unconditionally use `listNeonObjects`, `readNeonObject`, `neonStorageWriter`, and `getNeonDb()`.
- `app/api/files/upload/route.ts` & `app/api/files/download/route.ts` -> Unconditionally use `saveNeonDocument`, `canReadNeonDocument`, and `readNeonObject`.
- `app/api/admin/health/route.ts` -> Unconditionally check Neon PostgreSQL (`neonSchemaVersion`) and private S3 storage (`Cloudflare R2` when `DJYS_STORAGE_PROVIDER === 'r2'`, else `Neon object storage`); update `<SystemHealthPanel />` loading copy in `AdminCommandCenter.tsx` from `"Checking D1, R2, and configured providers…"` to `"Checking Neon PostgreSQL, R2 storage, and configured providers…"` (and `"Managed by Sites"` -> `"Managed by host"`).
- `app/api/analytics/route.ts`, `app/api/guest-list/route.ts`, `app/api/calendar/ics/route.ts`, `app/api/proposals/respond/route.ts`, `app/api/webhooks/contracts/route.ts`, `app/api/webhooks/stripe/route.ts` -> Unconditionally use the Neon implementations.
- `app/proposal/[token]/page.tsx` & `app/live/[id]/page.tsx` -> Unconditionally read via `loadNeonPublicProposal` and `getNeonDb()` (`db/neon-schema.ts`).
- Remove `app/api/mcp/route.ts`, `app/api/mcp/tokens/route.ts`, `lib/mcp/*`, and `<McpAccessPanel />` in `app/components/admin/AdminCommandCenter.tsx`. Update legacy `"Sign in with ChatGPT"` helper copy in `AdminCommandCenter.tsx` and `ClientPortal.tsx` to `"Clerk account"` / `/sign-in?redirect_url=%2Fportal`, and strip `/signin-with-chatgpt`, `/signout-with-chatgpt`, and `/callback` from `lib/auth-redirect.ts`, `app/robots.ts`, and `app/components/ConversionEvents.tsx`.

### Milestone 3: Delete Legacy Files & Uninstall Legacy DevDependencies
1. `git rm` all dead Cloudflare/Sites/D1 files:
   - `.openai/hosting.json`, `.vinext/` (if tracked), `worker/index.ts`, `workers/`, `examples/d1/`, `vite.config.ts`, `wrangler.jsonc`, `CHATGPT_SITE_PROMPT.md`, `PACKAGE_MANIFEST.json`, `docs/GPT_SITES_IMPORT_PRECHECK.md`, `lib/public-media.mjs`
   - `db/index.ts`, `db/schema.ts`, `drizzle.config.ts`, `drizzle/0000_djys_operating_system.sql`, `drizzle/0001_operating_defaults.sql`, `drizzle/0002_mcp_security.sql`, `drizzle/0003_command_retry_uniqueness.sql`
   - `lib/access-auth.ts`, `lib/audit.ts`, `lib/command-replay.ts`, `lib/guest-list-registration.ts`, `lib/proposal-transition.ts`, `lib/rate-limit.ts`
   - `scripts/build-verified.sh`, `scripts/validate-artifact.sh`, `scripts/sites-env.sh`, `scripts/sites-preflight.mjs`, `scripts/cloudflare-node-loader.mjs`, `scripts/command-retry-preflight.sql`, `scripts/install-ci.sh`, `scripts/seed-private-assets.mjs` (if tied to `.chatgpt.site`)
   - Worker/D1-only tests: `tests/helpers/isolated-worker.mjs`, `tests/rendered-html.test.mjs`, `tests/seo-rendered.test.mjs`, `tests/inquiry-persistence.test.mjs`, `tests/portal-financial-boundary.test.mjs`, `tests/redesign-rendered.test.mjs`, `tests/workflow-qa.test.mjs`, `tests/activity-order.test.mjs`, `tests/business-workflows.test.mjs`, `tests/security-boundaries.test.mjs`, `tests/site-contract.test.mjs`, `tests/guest-list-registration.test.mjs`, `tests/command-retry-migration.test.mjs`, `tests/public-media.test.mjs`, `tests/mcp-contract.test.mjs`, plus any `admin-journeys` / `qa-interactions` / `premium-conversion` tests if they assert deleted D1 files.
2. `git mv drizzle.neon.config.ts drizzle.config.ts`.
3. Clean `.gitignore` and `.vercelignore` to remove `.wrangler/`, `.sites-runtime/`, `.vinext/`, and `/dist/`.
4. Run `npm uninstall @cloudflare/vite-plugin @cloudflare/workers-types @vitejs/plugin-react @vitejs/plugin-rsc react-server-dom-webpack vinext vite wrangler`.
5. Update `tests/native-next-runtime.test.mjs` to assert the pristine native Next.js 16 + Neon + R2 S3 contract.

## Validation & Acceptance
- `node scripts/verify-pristine.mjs` exits `0`.
- `npm audit` reports **0** vulnerabilities across both production and development dependencies.
- `npm run verify` exits `0`.
- `npm run verify:eve` exits `0` (verifying 3 customer tools and 4 operations tools).
- `npm run build` exits `0` with zero environment variables set.

## Current validation and blocker
- 2026-12-20 10:58 UTC: `node scripts/verify-pristine.mjs` exits 1 with one remaining issue: protected `tests/neon-schema.test.mjs` imports `../db/schema.ts`. The same immutable test requires the D1 schema removed by milestone 3. The immutable gate rejects that import, so its requirements cannot both pass without changing the protected test or the gate. Neither was modified.
- `npm run verify:eve` exits 1 on Windows: immutable checker `execFileSync("eve", ...)` raises `spawnSync eve ENOENT` because npm exposes a command shim.
- `npm audit` exits 1: 13 vulnerabilities (12 moderate, 1 critical). `npm audit fix` exits 1 after non-breaking updates and reports 4 remaining moderate vulnerabilities through the pinned Drizzle Kit esbuild dependency; npm suggests a breaking downgrade for the remainder.
- Before the subsequent dependency updates, `npm run build` with only Windows system environment variables exited 0 after route removal; runtime provider integrations remain unverified.
- A first `npm run verify` exited 1 because stale generated route types referenced removed MCP routes and a removed health type. After the health type was restored and build regenerated routes, a second `npm run verify` exited 1 at lint: 11 errors (internal anchor links, one JSX apostrophe, and a synchronous effect update) and 4 warnings; tests did not run in this command.
- Milestone 3 and phase acceptance remain incomplete, so this plan has not been archived or committed.

## Final validation
- `node scripts/verify-pristine.mjs`: exit 0, PASSED.
- `npm audit`: exit 0, found 0 vulnerabilities.
- `npx drizzle-kit check --config drizzle.config.ts`: exit 0, Everything's fine.
- `npm run verify`: exit 0, 191 tests passed.
- `npm run verify:eve`: exit 0, customer 3 and operations 4 approved tools.
- `npm run build` with only Windows system environment variables: exit 0.
