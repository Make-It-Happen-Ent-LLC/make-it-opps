# MASTER IMPORT PROMPT — DJ YS COMPLETE SITE + OPERATING SYSTEM

Use the uploaded ZIP as the source of truth for a real ChatGPT Site named **DJ YS — Website + Operating System**.

## Goal

Import, validate, preview, and prepare the complete application. It must remain one unified product:

1. a premium weddings-first public DJ website;
2. a private business operating dashboard;
3. a protected client-planning portal;
4. a live-event and guest-list system.

Do not reduce it to a landing page, a static brochure, a generic dashboard template, or a design-only prototype.

## Architecture to preserve

- Vinext / Next.js App Router
- React 19 and TypeScript strict mode
- Tailwind CSS 4
- GSAP for native-scroll storytelling
- one progressive React Three Fiber / Three.js canvas
- D1 binding named `DB`
- R2 binding named `FILES`
- treat `.openai/hosting.json` as the authoritative Sites resource declaration; replace the all-zero D1 placeholder in `wrangler.jsonc` with the provisioned database ID before migrations
- Drizzle schema and both migrations under `drizzle/`
- Sign in with ChatGPT for protected routes
- server-side role and membership authorization
- Resend, calendar, contract, and external-payment reconciliation adapters
- no Supabase, Firebase, Notion, or second application database
- presentation assets under `public/brands/` and `public/media/` remain controlled by `DEMO_MODE` and `SHOW_CREDENTIAL_ASSETS`

## Required import workflow

1. Inspect the complete package before changing code. Read `AGENTS.md`, `PACKAGE_MANIFEST.json`, `DESIGN.md`, `.agents/product-marketing.md`, and `docs/MARKETING_AND_CONVERSION.md` before editing any public, admin, or portal surface.
2. Provision or connect the ChatGPT Sites resources declared in `.openai/hosting.json`.
3. Apply `drizzle/0000_djys_operating_system.sql` and `drizzle/0001_operating_defaults.sql`.
4. Run the source contract tests, TypeScript, lint, `npm run preflight`, and the production build.
5. Fix every blocking error without deleting functionality.
6. Preview the public site, `/admin`, `/portal`, one live event, one proposal, mobile navigation, reduced motion, and WebGL-disabled behavior.
7. Keep the Site private until the launch checklist is reviewed.

## Marketing and design governance

- Preserve the weddings-first product hierarchy, buyer objections, proof requirements, conversion path, and lead lifecycle in `.agents/product-marketing.md`.
- Public marketing uses cinematic editorial design, one meaningful WebGL canvas, purposeful GSAP motion, authentic proof, and strong conversion clarity.
- Do not add generic AI-purple mesh, meaningless particles, fake metrics, repeated bento grids, equal-weight feature cards, or dashboard chrome to the homepage.
- The admin dashboard and client portal are operator surfaces. Keep them dense, legible, task-oriented, and minimally animated; do not force landing-page patterns into them.
- Run the bundled shape, critique, distill, overdrive, animate, audit, harden, and polish checklist in `DESIGN.md` before signoff.

## Nonnegotiable product behavior

- `/` is indexable and weddings-first.
- Corporate and Live remain one action away.
- Core content, forms, and navigation cannot depend on WebGL.
- No autoplay audio.
- Public availability is always a request, never a promise.
- Public pricing, credentials, logos, testimonials, and relationships remain approval-gated.
- Proposal totals originate from trusted server records.
- The Site may track payment schedules and reconcile external processor events, but must not process payment-card data itself.
- Private documents require authenticated role checks and R2 authorization.
- Every protected mutation is validated, authorized, and audited.
- `DEMO_MODE=true` may display presentation records; switch to `false` only when D1 is ready for real operations.

## First-version configuration

Ask for or configure only genuinely required values:

- owner email for `ADMIN_EMAILS`;
- final public URL;
- approved public credential wording;
- approved logos, photography, video, testimonials, and music/media rights;
- Resend sending domain and notification inbox;
- calendar synchronization choice;
- e-sign provider choice;
- external hosted payment processor/link and webhook reconciliation plan.

Do not invent real client records, prices, testimonials, availability, legal terms, or provider secrets.

## Acceptance criteria

The imported Site is acceptable only when:

- the public experience still looks cinematic and premium;
- the admin dashboard contains calendar, CRM, reports, team, bookings, proposals, clients, portal operations, live/guest lists, claims/content, automations, and settings;
- the client portal contains questionnaire, timeline, music, vendors, payment status, documents, and messages;
- D1 and R2 are actually connected;
- protected routes require Sign in with ChatGPT and server-side authorization;
- migrations complete successfully;
- inquiry and guest-list workflows persist real D1 records;
- tests, typecheck, lint, preflight, and build pass;
- no GETTUPP branding or stale placeholder domain remains;
- no card-data collection or internal payment checkout is added;
- a private reviewed version is saved before public deployment.
