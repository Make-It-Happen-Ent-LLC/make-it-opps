# DJ YS backend boundary (canonical, 2026-12-31)

One Vercel project: `dj-ys-official`. Feature branch = preview deployment
until promotion; current production stays production.

1:1 mapping: git branch <-> Vercel preview deployment <-> Neon branch.
- `feature/djys-json-render` <-> preview deployment (branch alias
  `dj-ys-official-git-feature-djys-j-8a5b54-make-it-happen-ent-llc.vercel.app`)
  <-> Neon `DJ YS Official` (snowy-thunder-10945893, Factory org) branch
  `preview/feature/djys-json-render` (br-old-boat-bo9pjvzy, forked from
  production br-wild-sound-boi1kvxb by the Vercel-Neon integration).
- Production <-> production deployment (v2-trunk) <-> Neon production
  branch. Promotion = merge to production branch + apply the same DB
  migrations to Neon production + env parity check; rollback = previous
  production deployment alias + Neon point-in-time branch. Never promote
  by pointing production env at a preview branch.

Env is per-preview, branch-scoped (`target=preview`,
`gitBranch=feature/djys-json-render`): DATABASE_AUTHENTICATED_URL
(render_app on the Neon preview branch), DJYS_LEADS_DATABASE_URL
(render_leads insert-only on the same branch), DJYS_TENANT_ID/SLUG,
DJYS_PROJECT_SLUG, DJYS_AGENT_SUBJECT, NEON_AUTH_BASE_URL/JWKS_URL,
NEON_DATA_API_URL, NEON_STORAGE_*, DJYS_EVE_ENABLED, DJYS_PREVIEW_MODEL
(zai/glm-5.3-flash Token Pass). No FACTORY_* env in this product.

Boundary: only DJ YS in the DJ YS backend (render.* schema, 14 tables,
RLS). Factory state (factory_* tables) lives only in the factory backend
(harness-v2). The factory backend may control this backend only through
typed broker/Port governed transitions (provision/branch/env.wire/
role.lease), never raw SQL, never factory tables/data here. Product
runtime has no factory/Port dependency. `npm run verify` runs
`scripts/check-no-factory.mjs` and fails closed on residue.

Booking leads: public form -> POST /api/leads -> render.leads, anonymous
insert only (RLS stage='new', honeypot + rate limit + idempotent
submission_key). Primary path is direct Postgres (option 3, 2026-12-31):
the Data API does not support PG19 yet (provision POST 500s on this
project), so leads connect as the dedicated insert-only login role
`render_leads` (member of `anonymous` only, docs/NEON-0007-LEADS-DIRECT-PG.sql)
via branch-scoped DJYS_LEADS_DATABASE_URL, SET LOCAL ROLE anonymous per
transaction (lib/leads-db.ts). Config fails closed on missing env, any
username other than render_leads (no render_app/owner credential), or a
host on a different Neon branch than NEON_AUTH_BASE_URL (stale-env guard).
The Data API client (lib/data-api.ts) is retained as fallback only when
DJYS_LEADS_DATABASE_URL is unset, for if/when Neon ships Data API on PG19;
a set-but-invalid direct env never falls through to it. Specs already read
direct-PG (lib/neon-store.ts, render_app); staff-gated GET /api/health
reports wiring booleans + anon published-spec count via direct PG, with
Data API status reported non-gating. Catalog entries carry per-component
prop subsets + typed navigate/submitInquiry actions
(scripts/unit-proof.ts). Remaining live gate: create render_leads on the
preview Neon branch + apply 0007 grants + set DJYS_LEADS_DATABASE_URL
branch-scoped (preview, gitBranch=feature/djys-json-render) on
dj-ys-official, and staff sign-up -> DJYS_STAFF_IDS/EMAIL branch-scoped
env; code fails closed (honest 503) until then. Production gets its own
render_leads + env on the production Neon branch at promotion — never
point production at the preview branch credential.
