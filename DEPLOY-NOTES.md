# DJ YS json-render — deploy notes (Lane C, 2026-12-30)

Bundle: `bundle_audit:o4s2lhm6uducpa2gbb9s`
bundle_hash=`957e702ce385da8b5b379f742291ed85423f527dd8c6fc34bd11613c0f05e6b5`
content_hash=`d5d7500bb68f3e383861bcccc2f5f09919f473f58f8bf438b4a1e794a8e4c1ed`

Standalone DJ YS product. No factory/Port dependency. Production
`dj-ys-official` untouched; no production deploy, no merge.

## Budget gate (checked first, Vercel connector, opps@makeithappenentllc.com)

- Team Make It Happen Ent LLC (`make-it-happen-ent-llc`), Pro plan.
- Billing charges 2026-12-03 → 2026-12-30: **billed $60.67, effective
  $80.67** (Pro $17.42, Sandbox Provisioned Memory $12.56, Build CPU
  Minutes $9.00 billed / $20.64 effective, …).
- Still accruing: 2026-12-29 → 12-30 billed $1.41 (builds included).
- $40 budget cap for the cycle ending 2027-01-03 is already exceeded
  ($40.90 on Dec 29 per prior record; $60.67 billed by Dec 30).
- **Verdict: budget does not allow a preview deployment.** No Vercel
  deployment was created. Local preview + PR + exact deploy command below.

## AI Gateway auth (proven, real model edit)

- No static gateway key exists anywhere (checked env names on
  `dj-ys-official` + `eve-ember-agent`: no `AI_GATEWAY_API_KEY`; repo rule
  is OIDC-only). Auth = **Vercel project OIDC**.
- New Vercel project shell created for this app: `djys-json-render-preview`
  (team Make It Happen Ent LLC). `vercel link` + env pull wrote
  `VERCEL_OIDC_TOKEN` (name only) into local `.env.local` (gitignored).
  Deployed on Vercel, the platform injects `VERCEL_OIDC_TOKEN`
  automatically — no env var to set.
- The legacy agent endpoint is retired. Eve uses only the Token Pass model through Vercel OIDC.

## Eve (latest, integrated)

- npm latest `eve@1.31.0` (2026-12-30); production repo pins 1.14.0.
  Installed exact `eve@1.31.0` + `zod@4.6.7` (eve peer), `ai@7.1.20`
  satisfies eve peer `^7.1.20`. Official scaffold: `eve init .`.
- `agent/` dashboard agent: `defineAgent({ tool:false,
  defaultTools:false, model:"zai/glm-5.3-flash" })`, instructions,
  channel `localDev() in development and Neon Auth in production`, `uploadPolicy:"disabled"`, 4 typed
  tools (`list_specs/read_spec/save_spec_draft/publish_spec`) wrapping the
  same `specStore` as the AI SDK agent; `publish_spec` has
  `approval: always()`.
- `next.config.ts`: `withEve` from `eve/next` only when
  `DJYS_EVE_ENABLED=true` (production repo kill-switch pattern).
  Dashboard shows Eve chat panel (`useEveAgent` from `eve/react`) when
  enabled, honest "held" panel otherwise.
- **Proof:** `eve info` 4 tools, 0 diagnostics; `eve build` OK;
  `DJYS_EVE_ENABLED=true next build` OK; `next start` serves dashboard +
  pages 200 with Eve mounted; prod-mode `/eve/v1/session` correctly
  401s (localDev rejects in production — fail-closed). Under
  `eve dev --no-ui`, a real Eve session called `list_specs` via the
  model and reported 9 specs. Eve dev process stopped after proof.
- Before any public deployment: replace `localDev()` channel auth with
  staff auth (production repo uses staff JWT + session ownership).

## Preview: local now, deploy command when budget allows

Local (running at report time): `http://localhost:4317/dashboard`
(`DJYS_EVE_ENABLED=true npm run start` in `preview/`, after
`eve build` + `next build`). Pages verified 200: `/`, `/dashboard`,
`/blog`, `/blog/first-dance-tips`, `/weddings`, `/booking`.

Deploy (preview only, NOT production) once budget/Johnny approves —
project already linked locally (`.vercel/project.json`):

```bash
cd ~/workspace/djys-json-render/preview
~/workspace/tools/vercel-cli/node_modules/.bin/vercel deploy --scope make-it-happen-ent-llc
# preview deployment URL prints; do NOT add --prod
```

Caveats for a deployed preview:
- Set env names on the Vercel project before deploying: `DJYS_EVE_ENABLED`
  (=true to mount Eve), Neon store vars from NEON-NOTES.md
  (`DATABASE_AUTHENTICATED_URL` etc.) — values via Vercel dashboard/CLI,
  never chat. `VERCEL_OIDC_TOKEN` is platform-injected.
- Media route streams from `../source/public` locally; a deployed preview
  needs media in R2/Neon storage (separate lane) or media 404s.
- Spec store: Neon when `DATABASE_AUTHENTICATED_URL` set; local JSON files
  in dev only. Production without the env var now fails closed instead of
  silently serving/writing file specs (Lane B audit, 2026-12-30).
- Legacy write routes return 401 in production. See README for staff session configuration.

## Repo / PR

New standalone repo `Make-It-Happen-Ent-LLC/djys-json-render` (private),
chosen over make-it-opps: standalone product, and a make-it-opps PR would
trigger `dj-ys-official` preview builds against the over-budget team.
Branch → PR → CI checks (validate + eve info/build + next build), no
merge. PR link in Lane C report / appended below when created.

## PR status (2026-12-30)

GitHub App cannot create repositories (403 on both org
`Make-It-Happen-Ent-LLC` and user `makeithappenentllc`). A make-it-opps PR
was rejected on purpose: it would trigger `dj-ys-official` preview builds
against the over-budget team and bury standalone code in the production
repo. Local git snapshot is ready in `preview/`: `main` (scaffold) +
`lane-c/gateway-eve-preview` (full app, secret-scan clean, `.env.local`
excluded). Local CI-equivalent checks all pass: `npm run validate`
(8 specs ALL VALID), `eve info` (4 tools, 0 diagnostics), `eve build`,
`DJYS_EVE_ENABLED=true next build`.

Exact unblock (Johnny, ~1 min): create empty private repo
`Make-It-Happen-Ent-LLC/djys-json-render` (no README) and add it to the
Muse GitHub App installation. Then Muse pushes `main` +
`lane-c/gateway-eve-preview` and opens the PR; `.github/workflows/ci.yml`
runs validate + eve info/build + next build on the PR. No merge without
Johnny.
