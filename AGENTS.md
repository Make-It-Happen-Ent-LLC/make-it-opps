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

- The owner's 4 December 2026 instruction supersedes the October homepage selection: redesign the full public site using Noma structure/interaction, Reverie cinematic direction and Northlight editorial discipline. Use the scoped studio-site / st- system. Preserve Make It Happen Entertainment identity and dedicated wedding, corporate, sports and live experiences.
- Verified arena, corporate and live credentials establish the master brand. The owner corrected the “illustrative” labels on the wedding assets supplied on 7 December: do not classify those files as fictional based on filenames. Preserve separate provenance for other assets with documented generation history.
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

## Flagship preview quality gate

For every DJ YS Flagship implementation or QA turn, inspect the exact candidate in a browser. Compare first paint and the first two seconds with live, at handset and desktop widths. Use docs/FLAGSHIP-QA.md and run npm run test:flagship before calling a pass. Record exact SHA, viewport, observed outcome, and a reproducible prevention rule in docs/flagship-regressions.md whenever you find a visual anti-pattern, off-brand behavior, or brief violation. An independent reviewer must challenge every numbered round before editing, produce a to-do list, and retest the exact resulting candidate. Every observed slop, off-brand treatment, or brief violation gets a permanent ledger ID, an example, and a regression check linked to a to-do. Do not close a revision on build or source inspection alone. Hosted field claims require field measurements. Use synthetic intercepted booking responses and no model or media spend without separate authorization. Preview only; never promote from this gate.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
