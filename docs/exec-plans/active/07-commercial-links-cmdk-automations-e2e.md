# ExecPlan 07: Self-Serve Commercial Links, `⌘K` Command Palette, Lead-Finder CRM Bridge & Automations Runner

This ExecPlan is a living document. Update `Progress`, `Surprises & Discoveries`, and `Decision Log` on disk after each milestone per `.agent/PLANS.md`.

## Purpose / Big Picture
Close the remaining operational loops in `AdminCommandCenter`, `LeadFinder`, and `ClientPortal` so the business runs smoothly end-to-end:
1. **Self-Serve External Payment & Contract Links in `/portal` (Zero Card Data On-Site):** Let finance-authorized staff attach an allowlisted external Stripe payment/invoice URL to a `payment_schedules` milestone and an external e-sign envelope URL to a `contracts` record, surfacing 1-click `"Pay externally ↗"` and `"Review & sign agreement ↗"` actions to `client` / `partner` / `parent` in `/portal` while keeping them 100% hidden from `planner`.
2. **Lead-Finder -> CRM Save Action:** Let sales staff save a human-verified Firecrawl discovery from `/admin/lead-finder` directly into Neon CRM (`stage: "nurture"`, `source: "lead-finder"`) with one click and an audit record.
3. **`⌘K` / `Ctrl+K` Operator Command Palette:** Instant keyboard navigation and quick-action launcher across all 14 `/admin` views, `/admin/realtime`, `/admin/lead-finder`, `/admin/site-editor`, and `/admin/eve`.
4. **Real Scheduled Automations Runner (Replacing the `501` Stub):** Implement a verified `CRON_SECRET`-authenticated automation processor (`POST /api/admin/automations/run`) and working `automation.retry` command for SLA overdue alerts, expiring proposals, and overdue payment reminders.

## Progress
- [ ] Milestone 1: Add `drizzle/neon/0003_commercial_external_links.sql` (`payment_schedules.external_payment_url`, `contracts.external_signing_url`), admin commands, and role-redacted `/portal` buttons.
- [ ] Milestone 2: Add human-reviewed `"Save to CRM"` action in `/admin/lead-finder` and the `⌘K` Command Palette in `AdminCommandCenter.tsx`.
- [ ] Milestone 3: Implement `lib/neon-automations.ts`, `POST /api/admin/automations/run` (`CRON_SECRET`), and working `automation.retry` in `lib/neon-admin-command.ts`.
- [ ] Milestone 4: Pass `node scripts/verify-pristine.mjs`, `node scripts/verify-flagship-polish.mjs`, `npm run verify`, `npm run verify:eve`, and `npm run build`.

## Surprises & Discoveries
- Production remediation (ExecPlan 08) added payment milestone/provider envelope attachment, internal automation checks and retry handling. External hosted payment/signing links, the command palette, CRM research import, provider email reminders, and full flagship acceptance remain incomplete. Migration 0003 is now the integrity migration; choose the next unused number for commercial links.
- *(Record URL host-allowlist rules and PGlite migration test updates.)*

## Decision Log
- **Decision:** Validate `externalPaymentUrl` strictly against HTTPS (`https://checkout.stripe.com/*`, `https://buy.stripe.com/*`, `https://invoice.stripe.com/*`) and `externalSigningUrl` against HTTPS (`https://`), never accepting `javascript:`, `data:`, HTTP, or embedded card inputs, and strip both fields whenever `!canReadPortalFinancials(role)` (`planner`).
  **Rationale:** Maintains the strict off-site payment security boundary and `planner` financial privacy rule while eliminating manual email back-and-forth for payment links.

## Plan of Work

### Milestone 1: Allowlisted External Payment & Contract Signing Links
1. Update `db/neon-schema.ts` and generate/create `drizzle/neon/0003_commercial_external_links.sql`:
   - `ALTER TABLE "payment_schedules" ADD COLUMN IF NOT EXISTS "external_payment_url" text;`
   - `ALTER TABLE "contracts" ADD COLUMN IF NOT EXISTS "external_signing_url" text;`
   - Update PGlite migration helper lists in tests if needed (ensuring `0000`–`0003` apply cleanly in order).
2. Add admin commands `payment.link` (`payment.reconcile` capability) and `contract.upsert` (`booking.write` + `snapshot.finance` capability) in `app/api/admin/command/route.ts` and `lib/neon-admin-command.ts`, audited inside the same transaction.
3. Expose `externalPaymentUrl` on `PortalSnapshot.bookings[i].payments` and `externalSigningUrl` on `PortalSnapshot.bookings[i]` **only** when `canReadPortalFinancials(membership.role)` is `true` (never for `planner`!). Render clear `"Open secure payment link ↗"` (`rel="noopener noreferrer" target="_blank"`) and `"Open contract to sign ↗"` buttons in `PaymentsView` and `PortalOverview`.

### Milestone 2: Lead-Finder CRM Save & `⌘K` Operator Command Palette
1. Add `lead.import_research` command (`lead.write` capability) or `POST /api/admin/lead-finder/save` (same-origin + `lead.write` capability):
   - Requires staff to supply a verified business/contact name, optional verified email, event type, source URL from the Firecrawl result, and human review note.
   - Atomically creates the `leads` record (`stage: "nurture"`, `source: "lead-finder"`), `lead_notes` with the verified source URL, follow-up `tasks` row, and `audit_events` record (`submissionKey` deduplicated).
2. Build `app/components/admin/AdminCommandPalette.tsx` using `@ui-sdk/react/dialog`:
   - Opens on `⌘K` / `Ctrl+K` (and a subtle `"Search ⌘K"` button in `command-toolbar`).
   - Searches loaded leads, bookings, client groups, and shows in-memory with arrow-key selection, and triggers quick navigation (`/admin/leads`, `/admin/realtime`, `/admin/lead-finder`, `/admin/site-editor`, `/admin/eve`, or a booking's Cue Sheet) or modal creation (`New Event`, `New Task`, `Draft Proposal`).

### Milestone 3: Durable Scheduled Automations Runner & Working `automation.retry`
1. Create `lib/neon-automations.ts` (`runScheduledNeonAutomations(db)`):
   - Evaluates idempotent operational checks and records/updates `automation_runs` + `audit_events`:
     1. `lead_sla_overdue`: Open `new` leads past `next_action_at` -> creates/escalates urgent internal task and dispatches optional Resend staff digest if configured (recording explicit `sent` | `disabled` | `failed` detail, never faking delivery).
     2. `proposal_expiring`: `sent` / `viewed` proposals past `expires_at` -> transitions to `expired` transactionally.
     3. `payment_overdue`: `pending` `payment_schedules` past `due_at` -> marks `overdue` and updates booking `payment_status` via `reconcileBookingPaymentState`.
2. Add `POST /api/admin/automations/run` authorized either by `Authorization: Bearer ${process.env.CRON_SECRET}` (`CRON_SECRET.length >= 32`) OR an authenticated admin with `automation.manage` capability (same-origin).
3. Upgrade `automation.retry` in `lib/neon-admin-command.ts` from `501` to re-queue and execute the targeted `automation_runs` record transactionally with full audit logging, and update `AutomationsView` in `AdminCommandCenter.tsx` with a `"Run checks now"` button and live run states.

### Milestone 4: Flagship Verification Gate
1. Run `node scripts/verify-pristine.mjs` and `node scripts/verify-flagship-polish.mjs`.
2. Add `tests/neon-commercial-links-and-automations.test.mjs` covering Stripe URL allowlisting, `planner` link redaction, `lead-finder` CRM import idempotency, proposal/payment automation transitions in PGlite, and `CRON_SECRET` auth rejection.

## Validation & Acceptance
- `node scripts/verify-pristine.mjs` exits `0`.
- `node scripts/verify-flagship-polish.mjs` exits `0`.
- `npm audit` reports `0` vulnerabilities.
- `npm run verify`, `npm run verify:eve`, and `npm run build` all exit `0`.
