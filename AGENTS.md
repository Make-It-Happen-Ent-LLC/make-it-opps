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

## Native Vercel release workflow (current)
For Vercel releases use docs/RELEASE_PIPELINE.md. Run npm run verify:release and the native Next build; all tagged Vercel CI checks must pass. Deploy to preview first and retain production approval as a separate gate. The older Sites workflow above is retained for legacy runtime maintenance, not the Vercel release gate.
