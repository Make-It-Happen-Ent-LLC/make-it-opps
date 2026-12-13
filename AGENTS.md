# DJ YS ChatGPT Sites Build Contract

This repository is a unified public website and private operating system. Do not reduce it to a landing page or replace working business functions with mocked UI.

## Authority order

1. `CHATGPT_SITE_PROMPT.md`
2. `PACKAGE_MANIFEST.json`
3. `DESIGN.md`
4. `.agents/product-marketing.md`
5. `docs/FEATURE_MATRIX.md`
6. `docs/ARCHITECTURE.md`
7. Existing source and migrations

## Required workflow

1. Inspect the package and `.openai/hosting.json`.
2. Preserve D1 binding `DB` and R2 binding `FILES`.
3. Apply all numbered migrations under `drizzle/` in order. For migration 0003, run `scripts/command-retry-preflight.sql` first; any duplicate group blocks deployment without deleting or merging audit history.
4. Preserve the public, admin, portal, live-event, guest-list, proposal, files, calendar, email, rights, audit, and integration boundaries.
5. Run `npm run verify`, `npm run preflight`, and `npm run build` before saving a version.
6. Review desktop, mobile, keyboard, reduced-motion, and WebGL-disabled states.
7. Save a private review version before any public deployment.

## Marketing and UX rules

- The owner's 9 October 2026 selection of the Make It Happen Entertainment reference supersedes the earlier homepage composition: MIH leads the homepage, with DJ YS explicitly introduced in the opening identity strip. Weddings, corporate and live retain their dedicated experiences.
- Verified arena, corporate and live credentials establish the master brand; wedding creative is explicitly non-documentary.
- Corporate and Live remain one action away.
- Use process clarity, proof, objection handling, and risk reduction. No fake urgency or fabricated metrics.
- Public marketing may be cinematic. Admin and portal surfaces remain dense, legible, and task-oriented.
- Do not apply landing-page card patterns to the operator cockpit or client portal.
- Do not add generic AI-purple mesh, repeated bento cards, fake dashboards, fake testimonials, meaningless particles, or multiple WebGL canvases.

## Commercial and safety boundaries

- Availability is a request, never a promise.
- Proposal totals are server-owned.
- Card data is not collected inside the Site.
- External contract and payment systems are adapter/reconciliation boundaries.
- Protected mutations require authentication, authorization, validation, and audit events.
- Private files require role checks and R2 authorization.
- Claims, credentials, logos, testimonials, pricing, and relationship marks remain evidence/rights gated.

## UI SDK
Use the official UI SDK skill and installed React package docs before changing its primitives. Keep agent transport and authorization separate; do not expose unrestricted agent actions on public pages.

## Agent runbook

This section adds delivery rules only. It does not change the build contract above: preserve the D1 binding `DB` and R2 binding `FILES`, apply all numbered migrations under `drizzle/` in order (for migration 0003, run `scripts/command-retry-preflight.sql` first), and keep the auth, audit, and integration boundaries stated in Required workflow and Commercial and safety boundaries.

- **First 5 minutes:** `git config core.hooksPath .githooks`, then `npm ci` on Node 26. The pre-push hook runs `npm run typecheck` when `node_modules` is present and otherwise prints a notice and skips; full verify is CI's job.
- **Exact verify commands (run before every PR):** `npm ci`, `npm run verify`, `npm run build`. Use Node 26 via `.node-version` (contains `26`; landed on `chore/production-ci` in PR #51, which this branch is based on).
- **CI evidence to quote in PRs:** workflow `CI`, job `CI` (job `ci`, name `CI`, in `.github/workflows/ci.yml` from PR #51; it runs `npm ci`, then `npm run verify`, then `npm run build`, with no secrets). Quote the workflow and job name with their result in the PR body; until PR #51 is on `main`, also quote local `npm run verify` and `npm run build` output. PR #51 records pre-existing `npm run verify` contract-test failures on `main` (16 tests, source/test drift from merged redesign work), so CI will surface them until a separate fix lands; do not conflate them with an unrelated change.
- **Branch and PR rules:** never push `main`. PR previews are the private review required by Required workflow step 7 above: production only after preview review and required CI pass. Fill the PR template/checklist in the PR body (no template file exists on the base branch yet), including the verify commands run and their results.
- **Ownership:** `CODEOWNERS` routes everything to `@makeithappenentllc` (the slug already used on the PR #39 branch); the org has no teams (`gh api orgs/Make-It-Happen-Ent-LLC/teams` returned `[]`), so there is no owners team slug to use.

### Environment separation

Never copy production values into Preview.

| Variable | Production | Preview | Development |
| --- | --- | --- | --- |
| Neon `DATABASE_URL` | Production Neon branch (pooled URL, secret) | Separate Neon preview branch | Separate local or branch database |
| Clerk (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`) | Live instance (`pk_live_...` / `sk_live_...`) | Dev instance (`pk_test_...` / `sk_test_...`) | Dev instance |
| R2 (`DJYS_R2_*`, bucket) | Production bucket once verified (`DJYS_STORAGE_PROVIDER=neon` until then) | Separate bucket | Separate bucket or none |
| Firecrawl (`FIRECRAWL_API_KEY`) | Production key | Separate key | Separate key or none |
| Resend and Stripe webhooks | Live endpoints and secrets | Test-mode endpoints and secrets | Test mode or local tunnel |

Known gaps from the PR #51 environment audit (verify before deploy and state the result in the PR): `DATABASE_URL` has two Preview records (duplicate) plus one Production record, so reconcile which Preview record is authoritative and confirm it points at the preview Neon branch, never a copy of Production; there are no Production R2 records (`DJYS_R2_*` exist as Preview-target records only), so add Production values deliberately if production R2 is intended and never copy Preview values into Production to fill the gap; and `DATABASE_URL`, Clerk, and `FIRECRAWL_API_KEY` are Vercel sensitive vars, so Production-vs-Preview sameness is unproven via API.

- **Vercel:** Git-connected project `dj-ys-official` (team `make-it-happen-ent-llc`), root directory `.`, production branch `main` (verified connected in PR #51), one Preview deployment per PR, and that Preview is the private review step before production.
- **Branch protection status:** a protection PUT on `main` (strict, code-owner reviews required with 0 approvals, conversation resolution required, force pushes and deletions off) was attempted once on 2026-12-13 and GitHub returned HTTP 403 `Upgrade to GitHub Pro or make this repository public to enable this feature.`, so protection is plan-gated, not active. That attempt raced the sibling production-CI work and used required context `verify` from PR #39's `ci.yml`, because the base branch had no CI file at execution time; the landed context from PR #51 is `CI`, so re-attempt the PUT with contexts `["CI"]` only when the repo plan changes. Compensating controls until then: the never-push-main rule, preview review before production, the pre-push typecheck hook, `CODEOWNERS`, and required-by-convention CI green plus the PR checklist on every PR.
