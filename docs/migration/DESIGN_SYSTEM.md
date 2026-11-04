# DJ YS visual system — November 4, 2026

Status: **migration-branch implementation**, not approved for public cutover.

## Design direction

Retain the established public identity: large editorial photography, local Barlow Condensed display, local Manrope UI/body, cream, ink, and muted gold. The site already has these font files under `public/fonts`; do not fetch web fonts at runtime or replace the visual identity with an unbranded admin template.

Operational screens should be quieter than the marketing site: readable Manrope headings and controls; tabular numerals; clearly separated metrics and data tables; muted-gold status and focus colors; generous line height; mobile-friendly 44px controls.

## Source of truth

- `app/design-tokens.css`: semantic colors, typography, radius, spacing, focus, responsive, and reduced-motion rules. It maps them into Tailwind v4 `@theme inline` variables for shadcn.
- `app/fonts.css`: self-hosted font faces, unchanged.
- `components.json`: shadcn CLI configuration; `components/ui/*` is the **editable** source-owned primitive layer.
- `lib/utils.ts`: standard `clsx` + `tailwind-merge` helper.
- `app/components/admin/LiveInquiries.tsx`: first real shadcn composition on an authorized app route. Card summary for at-a-glance status, searchable table for scanning and exact IDs.
- Existing public CSS remains in place; `design-tokens.css` loads after it with narrow overrides. The old CSS import chain is approximately 500 KB of source CSS and remains a deliberate future cleanup, not something to delete without visual regression coverage.

## 21st.dev assessment

Reviewed [21st.dev dashboard catalog](https://21st.dev/community/components/s/dashboard) and [dashboard architecture guidance](https://21st.dev/blog/react-dashboard-components). Relevant patterns: bento summaries, clean dashboard shells, readable data grids, thoughtful empty/loading states. 21st.dev and shadcn are complementary — community blocks versus low-level primitives. The DJ YS Realtime dashboard uses those patterns but does **not** import an unreviewed 21st.dev design.

The 21st CLI is available via `npx @21st-dev/cli`, but catalog code installs require a **21st.dev login or API key**. A read-only `21st search` attempt from this Sprite returned `Not signed in`. No login, keys, paid credits, hosted AI generation, or licensed component retrieval occurred. Once an account is connected, shortlist components and evaluate accessibility, runtime dependencies, maintained source, licensing and brand fidelity before installation.

## Layout & accessibility

- The original public site retains its media and branded type; narrow responsive refinements improve side gutters, line wrapping, tap targets, and focus.
- The Command Center keeps existing functionality and authorization. Tokens normalize side navigation, toolbar, cards, and controls without replacing sensitive admin logic.
- New `/admin/realtime` is gated by Clerk identity and server sales capabilities, and uses a sealed Neon live query. Summary metrics explicitly cover the **latest 50** records, not a fictitious site-wide total.
- Table scrolls horizontally below 650px, with accessible header semantics and searchable rows. Live status is announced without making every data cell an unsolicited live region.
- Local fonts use `font-display: swap`. Motion honors `prefers-reduced-motion`.
- Real browser screenshot/keyboard/accessibility QA on authenticated preview is **not yet established**. Do not claim a purely build-verified design is visually certified.

## Next before release

1. Authenticate against a permanent Clerk application with authorized staff; exercise full Realtime subscribe/reconnect/revocation scenarios.
2. Capture desktop and phone screenshots of public home, admin overview, live inquiries, forms and client portal; check overflow, tap targets, actual font loading, focus order, and contrast.
3. Port remaining D1/R2 backend and ensure the admin dashboard uses real Neon data before declaring this migration functional.
4. Consolidate the legacy CSS cascade in small route-scoped batches with screenshot diffs rather than wholesale deletion.

## Official references

- [21st.dev catalog](https://21st.dev/)
- [21st MCP and CLI](https://docs.21st.dev/mcp)
- [21st dashboard architecture](https://21st.dev/blog/react-dashboard-components)
- [shadcn/ui](https://ui.shadcn.com/docs)
- [Tailwind v4 theme variables](https://tailwindcss.com/docs/theme)
- [Neon Realtime Next.js example](https://neon.com/docs/realtime/examples/nextjs)

## Security and dependency audit

The UI pass identified an existing critical Next.js vulnerability in pinned Next.js 16.2.6. The migration branch has been updated to **Next.js 16.4.5**, matching `eslint-config-next` and **Zod 4.6.6**. After a non-force `npm audit fix`, the **production dependency** audit (`npm audit --omit=dev`) reports no known advisories. The **entire development dependency tree is not clean**: npm audit still reports advisories associated with legacy Cloudflare/Vinext-related tooling; those require a separate tested upgrade and are not authorization to force-upgrade or delete migration source. Keep production promotion gated independently.

## 21st.dev integration: Records Table (November 4, 2026)

Integrated the official [Records Table by theshanelevine](https://mcp.21st.dev/@theshanelevine/components/records-table) as a **substantial DJ YS-specific adaptation** under `app/components/admin/InquiryRecordsTable.tsx`. Catalog lookup and code retrieval ran through the authorized 21st.dev CLI in the DJ YS Sprite. This is not a generic dropped-in CRM demo: none of the original example companies or links are shipped. The table takes the authorized `LiveInquiryRow` array from existing Neon Realtime; no external feed, component API key, or new database capability is wired into browser code.

Behavior: sticky lead-ID column; accessible, reversible column sorting; keyboard-focusable horizontal scroll on phones; selectable rows with a native mixed-state Select All; copy-visible-selected lead IDs to clipboard with success/failure feedback; mobile toolbar; subdued stage and priority tags. Search and sorting stay local to the 50-row sealed read-only result. Source attribution is retained in the component code and design CSS.

Test contract: `tests/inquiry-records-table.test.mjs` validates no input mutation, default newest-first, date sorting with missing dates last, operational priority ranking, case-insensitive search/ID search, and presence of accessible table semantics without demo data. `npm run verify:next` covers this test together with existing Neon/Clerk invariants.

21st.dev account configuration is intentionally not a repo concern. The API key is stored **outside this repository** in the Sprite's private configuration file and loaded only for authorized CLI operations. The free tier reported one remaining code retrieval after inspecting Records Table; no generation credits or charges were used. Revalidate quota before any further retrieval. The API key was shared via chat and ought to be rotated independently.

Release blockers are unchanged: authenticated browser and responsive visual QA, actual Neon Realtime E2E subscription, permanent Clerk owner sign-in, backend parity, and independent review before any merge or production cutover.
