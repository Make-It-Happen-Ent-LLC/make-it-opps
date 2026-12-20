# DJ YS + Make It Happen Entertainment — official website

Production website for Jordan Townsend (DJ YS) and Make It Happen Entertainment: a Next.js App Router application on Vercel with Clerk auth, Neon Postgres, Cloudflare R2 private storage, and a Resend email adapter.

| | |
|---|---|
| Repository | `Make-It-Happen-Ent-LLC/dj-ys-official` (private) · default branch `main` |
| Hosting | Vercel (Pro) — team `make-it-happen-ent-llc`, project `dj-ys-official` (`prj_4ATolAkRjpJGUmOdM1dSnFoqMb0g`) |
| Framework preset | Next.js 16 (App Router, Turbopack), React 19, TypeScript strict |
| Node | 26.x (`.node-version`, Vercel project setting; `engines.node >=22.13.0`) |
| Install command | `npm ci` (`package-lock.json` committed) |
| **Build command** | **`npm run build`** (`next build`) |
| **Output directory** | **`.next`** — managed by the Next.js preset; no `outputDirectory` override in `vercel.json` |
| Production URL | `https://djysofficial.com` (target custom domain; see **Domain, DNS, and HTTPS**) · interim alias: `https://dj-ys-sites-migration.vercel.app` |
| Release marker | `X-DJYS-Release` response header on `/` = deployed commit SHA (set in `next.config.ts`) |

## Deploy

### Automatic deploys from `main`

Pushing (or merging) to `main` triggers a Vercel production build through the GitHub–Vercel integration and promotes it to the production aliases. No manual step is required. `vercel.json` → `git.deploymentEnabled` restricts builds to `main` plus the prefixes `agent/**`, `feature/**`, `fix/**`, `chore/**`, `dependabot/**`, `board-factory/**`, `swarm/**`, `factory/**`, `review/**`, `release/**`, `hotfix/**`, `develop`, `dev`, `staging`, `preview/**`; all other branches are `false`. Pull requests from an allowed prefix get Preview deployments only.

**Preview budget:** each live Vercel preview deployment holds one Neon branch (Neon Free = 10 branches incl. root). Keep at most 5 preview deployments alive, delete ad-hoc `vercel deploy` previews right after the check, and do not add patterns to `git.deploymentEnabled` — see [`docs/PREVIEW_DEPLOYMENT_BUDGET.md`](docs/PREVIEW_DEPLOYMENT_BUDGET.md). When previews fail with the Neon "Branch limit reached" / "Resource provisioning failed" message, run `node scripts/prune-vercel-previews.mjs` (dry run) and then `node scripts/prune-vercel-previews.mjs --apply`.

### One-command manual deploy

```bash
npm i -g vercel                      # CLI 65+ (once per machine)
vercel link --yes --project dj-ys-official --scope make-it-happen-ent-llc
vercel --prod                        # = vercel deploy --prod --scope make-it-happen-ent-llc
```

Non-interactive / CI: `VERCEL_TOKEN=<token> vercel deploy --prod --scope make-it-happen-ent-llc --yes`.

### Build skipping (affected-only builds) — disabled

The project-level "Ignored Build Step" (`commandForIgnoringBuildStep`) was cleared because it ran `git diff` inside the build container, where `.vercelignore` has already removed `.git`; doc-only pushes to `main` therefore ended in an ERROR deployment instead of being skipped. Every push to `main` builds now (≈20–40 s). If affected-only builds are reintroduced, do not depend on git history inside the build container.

### Verify a deploy

```bash
curl -sI https://dj-ys-sites-migration.vercel.app/ | grep -i x-djys-release
curl -s  https://dj-ys-sites-migration.vercel.app/ | grep -o 'rel="canonical" href="[^"]*"'
vercel ls dj-ys-official --environment production | head
```

`X-DJYS-Release` must equal `git rev-parse origin/main`. The canonical, `og:url`, `robots.txt` `Sitemap:`, `sitemap.xml` `<loc>`, and JSON-LD `@id` values are all derived from `PUBLIC_SITE_URL` in `lib/public-seo.ts`.

## Domain, DNS, and HTTPS

**Canonical policy:** apex is canonical — `https://djysofficial.com`; `www.djysofficial.com` permanently redirects (308) to the apex. `PUBLIC_SITE_URL` in Vercel Production must equal the canonical origin `https://djysofficial.com` (no trailing slash needed).

Planned production domain: **`djysofficial.com`** (registered through Vercel Registrar on the `make-it-happen-ent-llc` team, so DNS and TLS are managed by Vercel).

### DNS records

If the domain is managed by Vercel DNS (default for domains bought through Vercel):

| Host | Type | Value |
|---|---|---|
| `@` (djysofficial.com) | A | `76.76.21.21` |
| `www.djysofficial.com` | CNAME | `cname.vercel-dns.com` |

Zone nameservers (Vercel Registrar): `ns1.vercel-dns.com`, `ns2.vercel-dns.com`.

If using an external DNS provider instead:

| Host | Type | Value |
|---|---|---|
| `djysofficial.com` | A | `76.76.21.21` |
| `www.djysofficial.com` | CNAME | `cname.vercel-dns.com` |

### Attaching / changing the domain

```bash
# 1. Register (charges the team's payment method) or attach an owned domain
vercel domains buy djysofficial.com --scope make-it-happen-ent-llc --amount <quoted-price> \
  --auto-renew --use-billing-details --first-name <first> --last-name <last> --phone <e.164>
#    or, for a domain already owned: vercel domains add djysofficial.com dj-ys-official --scope make-it-happen-ent-llc

# 2. Apex is the project production domain (add without redirect). www redirects permanently to apex:
#    Vercel API: POST /v10/projects/prj_4ATolAkRjpJGUmOdM1dSnFoqMb0g/domains
#      {"name":"www.djysofficial.com","redirect":"djysofficial.com","redirectStatusCode":308}
#    (or Dashboard → Project → Settings → Domains → Add www → "Redirect to apex")

# 3. Confirm configuration and certificate issuance
vercel domains inspect djysofficial.com
vercel domains verify djysofficial.com

# 4. Point canonical URLs at the domain and redeploy
vercel env add PUBLIC_SITE_URL production      # value: https://djysofficial.com
vercel --prod          # or push any commit to main
```

HTTPS is automatic: Vercel issues and renews the certificate once DNS verifies, redirects `http://` → `https://`, and serves `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`.

### Domain acceptance checks

```bash
curl -sI https://djysofficial.com/        | grep -iE '^HTTP/|strict-transport'
curl -sI https://www.djysofficial.com/    | grep -iE '^HTTP/|location'          # expect 308 → https://djysofficial.com/
curl -s  https://djysofficial.com/        | grep -o 'rel="canonical" href="[^"]*"'
curl -s  https://djysofficial.com/robots.txt
curl -s  https://djysofficial.com/sitemap.xml | grep -o '<loc>[^<]*' | head
```

No served page, `robots.txt`, or `sitemap.xml` entry may reference the retired `dj-ys-official.mplsjohnnycage.chatgpt.site` host.

## Environment variables and secrets

All runtime configuration is stored in Vercel project settings (separate Production and Preview targets). Nothing secret is committed: `.gitignore` ignores `.env*` except `.env.example`, and `npm run verify` → `scripts/sites-preflight.mjs` scans the tree for embedded credential patterns (`sk_live_`, `sk-proj-`, `AIza`, private keys, `whsec_`).

| Variable | Target | Purpose |
|---|---|---|
| `PUBLIC_SITE_URL` | Production | Canonical origin — must be `https://djysofficial.com` once the domain is live |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Production, Preview branch | Neon Postgres connection (Drizzle) |
| `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Production, Preview | Clerk production instance |
| `DJYS_BOOTSTRAP_OWNER_SUBJECT` | Production | Clerk user id granted the owner role |
| `DJYS_STORAGE_PROVIDER=r2`, `DJYS_R2_BUCKET=dj-ys-media`, `DJYS_R2_ACCOUNT_ID`, `DJYS_R2_ACCESS_KEY_ID`, `DJYS_R2_SECRET_ACCESS_KEY` | Production | Private document storage |
| `INQUIRY_NOTIFICATION_EMAIL` | Production | Inquiry notification recipient (`opps@makeithappenentllc.com`) |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL` | Production — **missing today** | Inquiry email delivery; while unset, `/api/inquiries` records `emailStatus: "disabled"` |
| `STRIPE_WEBHOOK_SECRET`, `CONTRACT_WEBHOOK_URL`/`_SECRET`, `CALENDAR_FEED_TOKEN`, `GOOGLE_CALENDAR_WEBHOOK_URL`/`_SECRET`, `MCP_TOKEN_PEPPER`, `ADMIN_EMAILS`, `RATE_LIMIT_SALT` | optional | Features stay disabled when unset |
| `DJYS_EVE_ENABLED`, `DJYS_SITE_EDITOR_ENABLED`, `OMNIROUTE_*` | optional | Leave unset until the related feature passes its launch gates |

Changing a variable:

```bash
vercel env add RESEND_API_KEY production    # prompts for the value; do not pass secrets on shared command lines
vercel env ls production
vercel env rm OLD_KEY production
```

Vercel environment changes apply only to **new** deployments: run `vercel --prod`, `vercel redeploy <deployment-url>`, or push a commit to `main`.

Hygiene note: production currently holds 14 `SUPABASE_*` / `NEXT_PUBLIC_SUPABASE_*` records that no code references (the app uses Neon). Remove them and rotate the exposed service-role key once the owner confirms no Supabase migration is planned.

## Monitoring

- **Uptime:** `.github/workflows/uptime.yml` ("Production uptime") runs hourly and on demand. It probes `BASE_URL` = repository variable `PRODUCTION_URL` (Settings → Secrets and variables → Actions → Variables), defaulting to `https://dj-ys-sites-migration.vercel.app`. Checks: `/`, `/weddings`, `/booking`, `/music`, `/robots.txt`, `/sitemap.xml` (HTTP 200 plus expected markers), `/api/admin/health` (HTTP 401 — the auth gate is alive), and presence of the `X-DJYS-Release` header.
- **Alerting:** on failure the workflow opens (or comments on) a GitHub issue titled `Production uptime check failing` in this repository; GitHub notifies repository watchers by email, and failed workflow runs also trigger GitHub's own run-failure notifications. A later green run comments and closes the issue.
- **Error/observability:** Vercel Dashboard → project `dj-ys-official` → Observability → Runtime Logs / Errors; CLI: `vercel logs <deployment-url>`, `vercel inspect <deployment-url>`. Vercel account/team emails are the escalation path.
- Update `PRODUCTION_URL` to `https://djysofficial.com` when the custom domain goes live: `gh variable set PRODUCTION_URL --body https://djysofficial.com`.

## Rollback

Rollback is an alias swap to an already-built READY production deployment — no rebuild, effective immediately.

```bash
# Roll back to the previous production deployment
vercel rollback --scope make-it-happen-ent-llc

# Roll back to a specific deployment
vercel rollback <deployment-url-or-id> --scope make-it-happen-ent-llc

# Or promote a known-good deployment directly
vercel promote <deployment-url> --scope make-it-happen-ent-llc
```

Dashboard equivalent: Project → Deployments → select a READY **Production** deployment → ⋯ → **Promote to Production** (Instant Rollback).

Procedure after a rollback:

1. Run `curl -sI https://<host>/ | grep -i x-djys-release` and confirm the header shows the older (known-good) commit SHA.
2. Smoke-check `/`, `/booking`, and `/robots.txt`.
3. Fix forward: revert or patch on `main`; pushing to `main` builds and promotes a new production deployment automatically.
4. Rollback does **not** revert environment variables or domain settings — change those separately (see above) and redeploy.

Last known good at setup time: `main@3dfee5a3dcca7369a99e751216fff6c3bb567c99` · deployment `dpl_3QrsBnEYkPy1sEYtkbFL8XJiTzPY` (`dj-ys-official-k6vhnw00r-make-it-happen-ent-llc.vercel.app`).

## Local development and verification

```bash
npm ci
npm run dev            # next dev
npm run verify         # typecheck + lint + contract tests + preflight (needs no secrets)
npm run verify:next    # native runtime tests + typecheck
npm run build          # next build → .next
```

`npm run build` runs without secrets. Preview deployments must never use the production Clerk instance, Neon database, or R2 bucket. The legacy `build:sites`, `dev:sites`, and `start:sites` scripts belong to the retired Cloudflare Sites package and are not used by Vercel.

## Architecture (current)

- **Runtime:** Next.js 16 App Router on Vercel (Node 26), React 19, TypeScript strict, Tailwind CSS 4, GSAP, React Three Fiber / Three.js
- **Database:** Neon Postgres via Drizzle ORM (`db/neon-schema.ts`)
- **Authentication:** Clerk; admin Command Center at `/admin`, client portal at `/portal`
- **Private files:** Cloudflare R2 bucket `dj-ys-media`, served only through authorized routes
- **Email:** Resend adapter (`lib/email.ts`)
- **SEO:** `lib/public-seo.ts`, `app/sitemap.ts`, `app/robots.ts` — all host values come from `PUBLIC_SITE_URL`
- **Legacy:** Cloudflare D1 / Vinext / ChatGPT Sites code paths remain in-tree while cleanup proceeds (see `docs/`)

## Payment boundary

The site does not collect card data or host an embedded card-entry experience. It stores trusted proposal totals, payment schedules, due dates, status, and external webhook reconciliation. Actual collection must use an approved third-party payment processor or external hosted payment link.

## Public-claim boundary

The package contains supplied DJ YS credentials for presentation. Before public launch, verify the exact wording, evidence, logo/media rights, and approval status for every credential and relationship. The claims desk is designed to block unsafe publication.

## Documentation

- `docs/OPERATIONS_RUNBOOK.md` — day-to-day operations
- `docs/ARCHITECTURE.md`, `docs/FEATURE_MATRIX.md`, `docs/DATA_MODEL.md`
- `docs/INTEGRATIONS.md` — provider env contract
- `docs/SECURITY_AND_PRIVACY.md`
- `docs/LAUNCH_CHECKLIST.md`
- `docs/VERIFICATION.md`
- `docs/PREVIEW_DEPLOYMENT_BUDGET.md` — preview deployment / Neon branch budget runbook
- `DESIGN.md`
