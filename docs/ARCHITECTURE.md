# Architecture

## System map

```text
PUBLIC VISITOR
  ├─ weddings-first website
  ├─ inquiry form
  ├─ live event + guest list
  └─ proposal response
          │
          ▼
TRUSTED NEXT/VINEXT SERVER
  ├─ Zod validation
  ├─ idempotency + rate limiting
  ├─ ChatGPT identity / role checks
  ├─ client membership checks
  ├─ rights and commercial guards
  └─ audit logging
          │
          ├──────────────► D1 `DB`
          │                 CRM, calendar, bookings, proposals,
          │                 portal, shows, automations, audit
          │
          ├──────────────► R2 `FILES`
          │                 role-authorized private documents
          │
          └──────────────► CONTROLLED ADAPTERS
                            Resend, calendar webhook, e-sign,
                            external payment reconciliation
```

## Runtime

The project uses Vinext so the Next.js App Router application can run in the Cloudflare-compatible ChatGPT Sites runtime. `worker/index.ts` delegates application requests to Vinext and preserves the image-optimization route.

## Source of truth

D1 is the only application database. Every business object is represented in `db/schema.ts` and created by the migrations in `drizzle/`.

R2 stores file objects only. Document metadata and visibility remain in D1. A file object is never enough to authorize a download.

## Authentication and authorization

Protected pages use Sign in with ChatGPT identity headers. Authorization is enforced again on the server:

- `/admin`: email in `ADMIN_EMAILS` or an active `staff_members` record;
- `/portal`: active membership in the relevant client group;
- R2 files: staff access or an active portal membership matching the document visibility and booking;
- staff changes: owner role only.

Development mode provides a local owner identity to simplify local previews. Production never trusts client-side role state.

## Public experience

The hero uses one React Three Fiber canvas as progressive enhancement. The DOM owns all copy, links, forms, headings, and layout. Reduced-motion and unsupported devices receive complete content without canvas.

## Business workflow

```text
visitor
→ inquiry
→ review / qualification
→ consultation
→ proposal
→ acceptance
→ contract metadata
→ payment schedule
→ confirmed booking
→ client portal
→ questionnaire / timeline / music / vendors / documents
→ final review
→ event execution
→ review / referral
```

## Observability

- `audit_events` records public, admin, portal, and webhook actions.
- `automation_runs` records scheduled, running, completed, and failed side effects.
- `/api/admin/health` checks D1, R2, email, calendar, contract, and payment-reconciliation configuration.
- Integration status is visible in the dashboard.
