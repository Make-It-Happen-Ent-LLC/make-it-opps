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
(render_app on the Neon preview branch), DJYS_TENANT_ID/SLUG,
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

Booking leads: public form -> POST /api/leads -> render.leads via Data API
anonymous insert (RLS stage='new' only, honeypot + rate limit + idempotent
submission_key). Data API client (lib/data-api.ts) fails closed when
NEON_DATA_API_URL is missing or on a different Neon branch than
NEON_AUTH_BASE_URL (stale-env guard); staff-gated GET /api/health reports
wiring booleans + anon published-spec count. Catalog entries carry
per-component prop subsets + typed navigate/submitInquiry actions
(scripts/unit-proof.ts). Remaining live gate: provision Data API on the
preview branch (anonymous-role reconciliation) + replace stale
NEON_DATA_API_URL branch env, and staff sign-up -> DJYS_STAFF_IDS/EMAIL
branch-scoped env; code fails closed until then.
