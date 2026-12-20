# DJ YS — Complete ChatGPT Sites Package

A real weddings-first DJ website plus private business operating system for Jordan Townsend / DJ YS.

This is not a static mockup. The package includes the public WebGL experience, a D1-backed CRM and calendar, proposals, booking operations, a role-protected client portal, R2 documents, live-event and guest-list management, claims/rights controls, reports, staff access, automations, audit history, and external-provider adapters.

## Core architecture

- **Runtime:** ChatGPT Sites-compatible Vinext / Next.js App Router
- **Frontend:** React 19, TypeScript strict, Tailwind CSS 4, GSAP, React Three Fiber, Three.js
- **Database:** Cloudflare D1 binding `DB`, Drizzle ORM, versioned SQL migrations
- **Private files:** Cloudflare R2 binding `FILES`
- **Authentication:** Sign in with ChatGPT headers plus server-enforced staff and client membership checks
- **Email:** Resend adapter
- **Calendar:** internal D1 source of truth, private ICS feed, optional Google Calendar write-through webhook
- **Commercial records:** versioned proposals, contract metadata, payment schedules, external-provider reconciliation
- **Security:** Zod validation, idempotent inquiry keys, hashed D1 rate limits, role checks, audit events, signed/private file authorization
- **Marketing system:** product marketing, customer research, copy, CRO, SEO, RevOps, sales enablement, onboarding, email, referral, and reputation requirements captured in `.agents/product-marketing.md` and `docs/MARKETING_AND_CONVERSION.md`
- **Design governance:** UI/UX Pro Max-style surface rules, Impeccable shape/critique/distill/overdrive/audit/harden/polish passes, anti-slop constraints, responsive behavior, and operator/portal exceptions captured in `DESIGN.md`

## Included product surfaces

### Public

- Weddings-first cinematic homepage with progressive WebGL and static/reduced-motion fallbacks
- Supplied Minnesota Wild and Grand Casino Arena presentation assets wired into an evidence/rights-gated arena proof section
- Explicit five-step conversion path from date request through proposal, portal planning, and event execution
- Weddings, planning process, planners/venues, corporate events, live, music, about, contact, privacy, terms, and accessibility routes
- Real inquiry form that creates contact, client group, lead, attribution, task, automation record, email event, and audit event
- Event-specific live pages and capacity-controlled guest-list requests
- Public proposal response links with immutable server-owned totals
- Dynamic sitemap, robots rules, metadata, and structured data
- Public operating-system preview that demonstrates the CRM, calendar, proposal, portal, claims, and review lifecycle without exposing private data

### Private administration

- Overview command center
- Master calendar, private ICS feed, holds, blocks, consultations, weddings, corporate events, and live dates
- Leads and CRM with explicit stages, assignment, priority, next actions, notes, search, and exports
- Conversion, source, revenue, portal-readiness, and risk reports
- Owner-controlled team access and roles
- Bookings, contract status, payment milestones, and event readiness
- Proposal creation, public links, view/accept/decline status, expiration, and trusted totals
- Client groups and portal operations
- Shows, guest lists, capacity, check-in, and exports
- Credentials, evidence, rights, publish status, and instant unpublish
- State-aware automation queue and retry controls
- Integration status, packages, audit history, health endpoint, and deployment checklist

### Client portal

- Role-protected event dashboard
- Versioned questionnaire
- Shared timeline
- Must-play, request, and do-not-play music lists
- Vendor directory
- Payment schedule/status and receipts metadata
- Authorized R2 documents
- Staff/client messages

## Import into ChatGPT Sites

1. Upload this ZIP to a ChatGPT conversation that has **@Sites** available.
2. Paste the contents of `CHATGPT_SITE_PROMPT.md`. The package also includes `AGENTS.md`, `PACKAGE_MANIFEST.json`, `DESIGN.md`, and the marketing/conversion contract so Sites can preserve the full product.
3. Let Sites import the source, provision the `DB` and `FILES` bindings, replace the all-zero local D1 placeholder in `wrangler.jsonc`, and apply both SQL migrations in `drizzle/`.
4. Keep the first version private while reviewing public claims, media rights, authentication, and all workflows.
5. Configure secrets through Sites settings, never in source or chat.
6. Save a version, test it, then publish only after the launch checklist passes.

## Local verification

```bash
npm install
npm run verify
npm run preflight
npm run build
```

Local Vinext builds require compatible native dependencies for the operating system running the command. ChatGPT Sites installs dependencies in its own supported runtime.

## Required launch configuration

```text
ADMIN_EMAILS=<owner ChatGPT account email>
DEMO_MODE=false
SHOW_CREDENTIAL_ASSETS=false
PUBLIC_SITE_URL=https://your-domain.example
```

`PUBLIC_SITE_URL` must be the final public host (no trailing slash); it drives canonical/Open Graph
URLs, `robots.txt` and `sitemap.xml`. Release 1 uses the interim Vercel host
(`https://dj-ys-sites-migration.vercel.app`); changing it requires a Production redeploy and a
sitemap re-submit — see `docs/DJYS-OWNER-HANDOFF.md`.

**Vercel Web Analytics is not an environment variable.** It is a dashboard toggle on the Vercel
project (`dj-ys-official` → Analytics), and `@vercel/analytics` renders only when Vercel's built-in
`VERCEL` variable is present — do not add one. The first-party `/api/analytics` log uses the
existing `DATABASE_URL` (Neon). Details: `docs/INTEGRATIONS.md`.

Then configure the optional provider values documented in `.env.example` and `docs/INTEGRATIONS.md`.

## Payment boundary

The Site does not collect card data or create an embedded card-entry experience. It stores trusted proposal totals, payment schedules, due dates, status, and external webhook reconciliation. Actual collection must use an approved third-party payment processor or external hosted payment link.

## Public-claim boundary

The package contains supplied DJ YS credentials for presentation. Before public launch, verify the exact wording, evidence, logo/media rights, and approval status for every credential and relationship. The claims desk is designed to block unsafe publication.

## Documentation

- `docs/ARCHITECTURE.md`
- `docs/FEATURE_MATRIX.md`
- `docs/DATA_MODEL.md`
- `docs/INTEGRATIONS.md`
- `docs/SECURITY_AND_PRIVACY.md`
- `docs/OPERATIONS_RUNBOOK.md`
- `docs/LAUNCH_CHECKLIST.md`
- `docs/SEO-ANALYTICS-PERFORMANCE.md`
- `docs/PRESENTATION_DEMO.md`
- `docs/VERIFICATION.md`
- `docs/MARKETING_AND_CONVERSION.md`
- `docs/GPT_SITES_IMPORT_PRECHECK.md`
- `DESIGN.md`
- `.agents/product-marketing.md`
- `PACKAGE_MANIFEST.json`
Flagship release: PR #26 + PR #27 merged 2026-12-03.
