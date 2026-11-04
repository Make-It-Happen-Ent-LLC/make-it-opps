# DJ YS Native Backend — implementation and release gates

Date: 2026-11-04. Scope: **DJ YS migration only**, branch `migration/native-nextjs-foundation`, PR #4. The original ChatGPT Sites deployment and its D1/R2 data have **not been changed**.

## Authentication: exact steps for the owner

1. Open the current Vercel Preview `/sign-up` (new account) or `/sign-in` (existing Clerk account). Complete email verification or the configured provider login.
2. Open `/account`. It displays the **verified account's Clerk subject** (`user_...`) and its DJ YS staff role, if provisioned. This subject is not a password or API key.
3. Securely configure `DJYS_BOOTSTRAP_OWNER_SUBJECT` to the intended owner's **exact** verified Clerk user ID in **Vercel Preview**, then redeploy the preview. This variable is **currently not configured**; without it no new account is automatically an owner. Do not infer ownership from email.
4. Visit `/admin` for the Command Center and `/admin/realtime` for read-only live inquiries. Staff other than the bootstrap owner additionally require an active Neon `staff_members` row whose Clerk subject and verified email both match; client portal requires an invited, subject-bound group membership.

The deployed preview currently uses Clerk development keys; long-term production authorization requires a permanent Clerk account, correct domain settings, and signed-in browser verification before promotion.

## Functional implementation matrix

| Feature | Neon implementation | Remaining E2E gate |
| --- | --- | --- |
| Public inquiries | Atomic contacts, groups, leads, tasks, attribution, audit, idempotent submissions; Postgres rate limiting | Real form/browser and Resend email verification; transactional race load test |
| Admin snapshots and CSV | Snapshot now reads Neon PostgreSQL, projections and exports use same source | Authenticated owner/staff browser QA |
| Admin commands | Lead edits/notes/assignment, tasks, events, packages, proposals, bookings, payments scheduling, portal invite/revoke, shows/check-in, content credentials, team/integration updates use PG transactions with audits | Verify each authenticated UI action; calendar/email delivery requires service credentials |
| Automation retry | Deliberately **501 Unsupported** on Neon (does not fake a worker job) | Implement actual queue/worker, retry semantics, audit and execution proof |
| Portal snapshots | Neon membership anchored by verified Clerk subject, scoped bookings, questionnaire, music, timelines, messages, documents, finance role projection | Invite email, real multi-account browser E2E |
| Portal commands | Transactional music requests, messages, questionnaire version check, timeline updates and replay protection | End-to-end signed-in browser tests, concurrent session tests |
| Live show guest list | Public show page and capacity-safe registration with show row lock, Postgres audit and rate limit | Public form submission against a controlled test show and simultaneous-guest load test |
| Public proposals | Token-scoped viewing; sent/viewed/expired and accepted/declined transitions and status audit | View/accept/decline real preview UI; configured contract service |
| Stripe reconciliation | Signed webhook (existing signature validation), Neon atomic payment/booking ledger, amount/currency verification, duplicate safety | Stripe test-mode account/events, callback configuration, payment creation and refund handling |
| Contract webhook | Bearer-authenticated event route, Neon transactional contract/booking status and audit | Configured contract provider, authorized signed callback, signed document verification |
| Analytics | PostgreSQL conversion events and rate limits | Browser telemetry tests; privacy/retention policy |
| ICS calendar | Token or authorized-staff protected Neon event feed | Calendar client import and optional Google write-through webhook |
| Private files | Neon S3 SDK adapter, metadata+audit transaction and orphan cleanup, subject-bound download, financial access protection | **Storage runtime credentials are NOT installed; actual file transfer not yet tested.** Bucket exists but remains private. |
| Private brand assets | Neon S3 adapter for listed, validated assets, download and restricted upload | Same storage credentials + actual rights-cleared media migration |
| MCP API / token management | **Legacy D1 paths remain on Vercel: not functional yet** | Port authentication, token tables, protocol and MCP tools with independent verification |
| Email notifications/invitations | Resend service adapter exists | Resend credentials, verified sending domain, delivery/bounce E2E |
| External Google Calendar | Existing optional webhook adapter | Provider endpoint/secret and sync verification |
| Backoffice source data | 32-table schema initialized in Neon, but source D1 production dataset has **not** been migrated | Approved and reconciled export/import, row counts and privacy review |

| Eve autonomous concierge and operations | Two Eve v1.0.0-rc.3 named agents, 6 typed capability-scoped Neon tools, signed JWT channels, approval-gated writes, React chat screens; compiled with no default shell/filesystem/web tools | **Held** until session read/stream ownership ACL, owner Clerk login, model/AI Gateway and budgets, real provider inference and approval-resume/browser E2E tests. See `EVE_AGENTS.md`. |

## Data and authority boundary

- Never treat an email address or headers as proof of identity; only Clerk's verified `providerSubject` is durable.
- All new DB mutations use typed Postgres queries and an in-transaction audit record. Replay keys are constrained by the existing PG partial unique index.
- Private buckets and files must remain private, only server-side S3 credentials, no public object URLs. Neon S3 access uses a scoped branch credential; see [official Neon storage authentication](https://neon.com/docs/storage/authentication).
- Never report third-party dispatch as successful when its adapter returned `disabled`, `not_configured`, or `failed`.
- Do not merge PR #4 or promote before release gates, separate independent review, real authenticated/browser E2E and permanent Clerk auth are complete.

## Verification

Run `npm run verify:next`, `npm run build`, targeted ESLint, `npm audit --omit=dev` and a real Vercel Preview smoke check. PGlite tests exercise actual PostgreSQL transactions but **are not equivalent to end-to-end provider authentication or real S3/Stripe/Resend/browser tests**.

Security: do not commit `.env*` or the previously shared 21st.dev key. Never create a public Neon storage bucket or enable permissive client-side SQL. Do not modify the original Sites production site. No new production deployment is authorized.

### OmniRoute Eve implementation — held for live provider connectivity

- Both Eve agents use a direct OpenAI-compatible OmniRoute model, no AI Gateway fallback; strict server-only endpoint/key/model validation, bounded session usage and timeouts.
- A separate `eve_session_owners` ACL now protects session continuation and stream routes; Preview Neon migration applied and verified. New agent ACL tests and tool-calling preflight tests pass.
- Real OmniRoute HTTPS endpoint, API key, tool-capable model, live inference, multiple-principal streaming tests, and owner-approved deployment switch are **not yet verified**. The connected Windows OmniRoute machine currently appears offline; Vercel Preview has no OmniRoute model variables. `DJYS_EVE_ENABLED` remains unset/disabled. Public booking still works.
- See `docs/migration/EVE_AGENTS.md` for the exact preflight and activation gate.
