> Historical harness setup prompts. Track A plans are now archived in `docs/exec-plans/completed/`; use `AGENTS.md` and the active Track B plans for current work. Do not run historical promotion or branch setup instructions without current authorization.

# Turnkey Prompts: OpenAI Dot (Setup) + Codex Track A (Cleanup) + Codex Track B (Flagship Upgrade & Polish)

## 1. Prompt for Your OpenAI Dot (Plant Master Harness v2 & Prep `v2-trunk`)

Attach `djys-codex-master-harness-v2.zip` to your **OpenAI Dot** and paste:

```text
I am attaching `djys-codex-master-harness-v2.zip` for our private GitHub repository `Make-It-Happen-Ent-LLC/dj-ys-official`.

Do NOT use `main` as our design baseline — `review/djys-integrated` at exact commit `ee395061a093ba321bfc586906fb4ef631e1085f` is our golden baseline. Plant this master harness and verify the environment so Codex can run Track A (Cleanup) and Track B (Flagship Upgrades):

1. Verify Node.js 26 (`>=24.0.0`), `npm`, `git`, and `gh` are available, then clone or fetch `Make-It-Happen-Ent-LLC/dj-ys-official` with all remote branches and tags (`git fetch origin --prune --tags`).
2. Extract `djys-codex-master-harness-v2.zip` to `/tmp/djys-harness` and execute:
   `bash /tmp/djys-harness/scripts/plant-harness.sh /tmp/djys-harness`
   Confirm that a verified `.bundle` backup of all 83+ branches was written outside the repo, `v2-trunk` was created at `ee395061a093ba321bfc586906fb4ef631e1085f`, repo-hygiene files were pulled from `origin/main`, all 7 ExecPlans (`01`–`07`) plus `verify-pristine.mjs` and `verify-flagship-polish.mjs` were planted and committed, baseline `npm run typecheck` / `npm run verify:next` / `npm run verify:eve` pass, and both gate scripts start in their expected RED state.
3. Run `bash scripts/triage-branches.sh --report` and share the branch fingerprint table. Do NOT delete any remote branches yet.
4. Audit Codex & Vercel Preview readiness (read-only — never print secrets and NEVER copy Production values into Preview):
   - Confirm Codex runs Node 26, loads `.codex/config.toml`, and has npm registry access (`npm uninstall` in Track A; `npm install @aws-sdk/s3-request-presigner` in Track B).
   - Check Vercel Preview variable names on `dj-ys-official` against `.env.example`.
5. Ask for my approval before running `git push -u origin v2-trunk`, then open a Codex task targeted at base branch `v2-trunk`.
```

---

## 2. Prompt for Codex — Track A (Un-Gate `ee395061a` + Purge Cloudflare Dead Code + Canonical Docs)

Run this first in Codex on a branch off `v2-trunk`:

```text
Goal:
Execute Track A (@docs/exec-plans/active/01-ungate-integrated-experience.md, @docs/exec-plans/active/02-prune-cloudflare-d1-vinext.md, and @docs/exec-plans/active/03-canonicalize-docs-and-promote.md) sequentially on a branch off `v2-trunk` so `dj-ys-official` renders CinemaHome + all 7 editorial destinations unconditionally and runs 100% on Next.js 16, React 19, Clerk, Neon PostgreSQL 18, Vercel Eve, and Cloudflare R2 (via `@aws-sdk/client-s3` HTTPS), with zero Cloudflare Worker, D1, Wrangler, or Vinext dead code remaining.

Context:
- Contract & protocol: @AGENTS.md and @.agent/PLANS.md
- Stack & architecture rules: @docs/TECH_STACK_AND_ENV.md, @docs/ARCHITECTURE.md, and @docs/R2-STORAGE.md
- Track A structural gate: @scripts/verify-pristine.mjs

Constraints:
- Do NOT weaken or edit @scripts/verify-pristine.mjs, @scripts/verify-flagship-polish.mjs, @scripts/check-eve-tooling.mjs, or `tests/neon-*.test.mjs`.
- Keep Cloudflare R2 S3 HTTPS (`DJYS_STORAGE_PROVIDER=r2`, `r2.cloudflarestorage.com`, `@aws-sdk/client-s3` with `forcePathStyle: true`) in `lib/private-storage-config.ts` and `lib/neon-storage.ts` intact.
- Scope unpublished sample Field Notes (`lib/review-field-notes.ts`) to `isPrivatePreview()`.
- Commit cleanly after each ExecPlan, updating `Progress`, `Surprises & Discoveries`, and `Decision Log` on disk and moving completed plans `01`–`03` to `docs/exec-plans/completed/`.

Done when:
1. `node scripts/verify-pristine.mjs` exits 0
2. `npm audit` reports 0 vulnerabilities across prod and dev dependencies
3. `npm run verify`, `npm run verify:eve`, and `npm run build` (with zero env secrets) all exit 0
```

---

## 3. Prompt for Codex — Track B (Flagship Performance, Presigned R2, Mix Deck, Cue Sheet & `⌘K` Upgrades)

Once Track A merges into `v2-trunk`, run this in a fresh Codex task off `v2-trunk`:

```text
Goal:
Execute Track B (@docs/exec-plans/active/04-performance-css-debloat-cache-components.md, @docs/exec-plans/active/05-presigned-r2-music-deck-dynamic-og.md, @docs/exec-plans/active/06-realtime-ssr-booth-cuesheet-playlist-import.md, and @docs/exec-plans/active/07-commercial-links-cmdk-automations-e2e.md) sequentially on a branch off `v2-trunk` to deliver the flagship DJ YS + Make It Happen Entertainment upgrades and polish.

Context:
- Contract & protocol: @AGENTS.md and @.agent/PLANS.md
- Stack & R2 specs: @docs/TECH_STACK_AND_ENV.md, @docs/ARCHITECTURE.md, and @docs/R2-STORAGE.md
- Mechanical gates: @scripts/verify-pristine.mjs and @scripts/verify-flagship-polish.mjs

Constraints:
- Do NOT weaken or edit @scripts/verify-pristine.mjs, @scripts/verify-flagship-polish.mjs, or @scripts/check-eve-tooling.mjs.
- Keep `npm run build` working with zero environment secrets (`DATABASE_URL` and Clerk keys unset in CI) when enabling `cacheComponents: true` and `'use cache'`.
- Keep `unoptimized` on private `/api/admin/assets/*` `<Image>` previews so protected R2 media never enters `/_next/image`, while enabling AVIF/WebP optimization on public assets.
- Enforce zero financial leakage: strip external payment/signing links from `planner` portal snapshots and exclude all financial columns from `lib/neon-cue-sheet.ts`.
- Commit cleanly after each ExecPlan (`04`–`07`), updating `Progress`, `Surprises & Discoveries`, and `Decision Log` on disk, adding unit/PGlite tests for every new capability, and moving completed plans to `docs/exec-plans/completed/`.

Done when:
1. `node scripts/verify-pristine.mjs` exits 0
2. `node scripts/verify-flagship-polish.mjs` exits 0
3. `npm audit` reports 0 vulnerabilities across prod and dev dependencies
4. `npm run verify` (`typecheck` + `lint` + full PGlite Postgres & unit suite) exits 0
5. `npm run verify:eve` exits 0
6. `DATABASE_URL="" NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="" CLERK_SECRET_KEY="" npm run build` exits 0
```
