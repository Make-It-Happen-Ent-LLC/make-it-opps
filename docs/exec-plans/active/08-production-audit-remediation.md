# ExecPlan 08 — Production audit remediation (Neon Auth baseline)

Base: `cursor/clean-slate-55ee` at `24057b2`. This is a separate review branch, not a production release. The current audit originally targeted the earlier Clerk/D1-era main branch; do not restore those runtime dependencies.

## Progress
- [x] Reconcile source against Neon Auth and current migration branch.
- [x] Prevent anonymous inquiry contact overwrite; preserve submitted claims as an unverified lead note.
- [x] Add owner-controlled subject-bound staff enrollment without email-only authority.
- [x] Add finance-authorized payment milestones and existing-provider envelope attachment, external status reconciliation and transaction audit.
- [x] Add real internal lead SLA/proposal expiration/payment overdue checks, authenticated cron endpoint and supported retry UI. External notifications are deliberately not sent.
- [x] Separate new conversion events from audit; exclude historical anonymous conversion entries from operational audit projection.
- [x] Register historical idempotent migrations, correct statement separators, add foreign keys and unique provider references. Local PostgreSQL migrator integration test covers the whole sequence.
- [x] Add baseline security headers, same-origin command guards, constant-time secret comparisons, production config presence check, sign-out and malformed-link handling.
- [x] Remove unapproved broad claims and unused Frost logo; retain precisely sourced historical event notes, not current/official affiliation.
- [x] Wire formerly omitted passing suites and new migration/finance/remediation tests.
- [x] Upgrade vulnerable Nodemailer; production dependency audit must pass.
- [ ] Verify review deployment with independent Neon Auth owner/staff/client/planner identities and isolated database.
- [ ] Perform read-only production migration preflight, backup/rollback verification, then approved migration and credential changes.
- [ ] Finish provider-hosted payment/signing links, verified end-to-end Resend/SMTP and external providers; complete operator edit/archive flows for packages, shows, events, tasks, vendors and music requests.
- [ ] Normalize historical textual UTC timestamps and replace unbounded dashboard projections with paginated/aggregated reads and streamed export; resolve unread message semantics.
- [ ] Repair three legacy suites targeting retired UI structures, independently complete Track B performance and polish gates 04-07, and validate browser/accessibility behavior. The three legacy suites now target the current CinemaHome, CinemaMotion, ConversionEvents, and MediaArchive surfaces. Track B polish gates remain open.
- [ ] Package and show edit/archive commands are in source. Event, task, vendor, and music-request edit/archive flows remain incomplete.

## Decision log
- Keep the historical storage column naming solely for compatibility; all authentication comes from verified Neon Auth sessions and matching immutable subject plus email.
- Missing rate-limiter configuration blocks hosted production build and protected health; never bypass abuse protection to make a public form pass.
- Finance controls do not create checkout/envelope objects with providers, collect card data, or mark payments paid/contracts signed without authenticated reconciliation. Manually copy provider identifiers; provider link publication is a separate step.
- New constraints intentionally fail if historical duplicates or orphaned rows exist. Never delete or merge records automatically.
- Historical conversion audit rows remain intact and are filtered from operational views; future conversion rows use their own relation.
- Removing arbitrary snapshot caps makes the current low-volume projection complete; this is not a scalable replacement for pagination. Track as remaining hardening.
- New automation checks only write local database state and internal tasks. Cron setup and external mail are approval-gated.
- No production data, secrets, DNS, deployment aliases or external email changed during source remediation.

## Migration release gate
Before applying `0003_production_integrity.sql`, run read-only duplicate checks for nonnull payment session IDs and contract envelope IDs plus orphaned events/tasks booking references. Compare the existing database journal and actual applied DDL with all registered migrations; resolve discrepancies manually. Back up and test rollback. Run on an isolated preview database first; production execution requires explicit approval.

## Validation & acceptance
Run `npm ci`, `node scripts/verify-pristine.mjs`, `npm run verify`, `npm run verify:eve`, `npm audit --omit=dev --audit=true`, `npm run build`; the separately maintained `verify-flagship-polish` gate must also pass before complete launch approval. `npm run test:legacy-contracts` exposes the known stale, not-yet-repaired suites.
