# Architecture

See [Realtime](REALTIME.md), [Eve](EVE_AGENTS.md) and [the data model](DATA_MODEL.md) for service contracts.

## System Map

```text
CLIENT SURFACES (Next.js 16 App Router · React 19)
  ├─ Public Cinema Home (/) & 7 Editorial Destinations:
  │   /weddings · /corporate-events · /sports · /live · /music · /about · /make-it-happen
  ├─ Compact & Guided Booking (/booking), Categorized Field Notes (/blog, /blog/[slug])
  ├─ Rooms Booking Decision Assist (/rooms/assist -> @json-render/react)
  ├─ Tokenized Public Proposals (/proposal/[token]) & Live Show Guest Lists (/live/[id])
  ├─ Branded Clerk Auth (/sign-in, /sign-up, /sign-out, /account, /unauthorized)
  ├─ Client Planning Portal (/portal — 8 role-scoped tabs)
  ├─ Operator Command Center (/admin, /admin/[view] — 14 views)
  │   ├─ Live Inquiries (/admin/realtime — @neon/realtime-react)
  │   ├─ Owner Site Editor (/admin/site-editor)
  │   └─ Sales Lead Finder (/admin/lead-finder — Firecrawl)
  └─ Eve Launchers & Panels (/eve, /admin/eve — eve/react + @ui-sdk/react)
          │
          ▼
VERCEL ROUTING & SERVER BOUNDARY (proxy.ts + Route Handlers)
  ├─ Clerk session middleware & verified subject resolution (user_...)
  ├─ Zod v4 validation, salted Postgres rate limiting & submissionKey idempotency
  ├─ Capability RBAC (6 staff roles · 21 capabilities · 4 portal roles · finance redaction)
  ├─ Deterministic Central Time normalization (America/Chicago)
  └─ Conditional Vercel Eve services (/eve/customer/v1/*, /eve/operations/v1/*)
          │
          ├──────────────► NEON POSTGRESQL 18 (`DATABASE_URL`)
          │                 35 tables · Drizzle ORM + postgres.js (`prepare: false`)
          │                 Transactional CRM, bookings, portal, CMS, Eve ACLs & audit_events
          │
          ├──────────────► NEON REALTIME (`NEON_REALTIME_URL` / `NEON_REALTIME_SECRET`)
          │                 Server-sealed deterministic live SQL (`LIMIT 50`) over WSS
          │
          ├──────────────► PRIVATE OBJECT VAULT (`@aws-sdk/client-s3`, `forcePathStyle: true`)
          │                 Cloudflare R2 (`DJYS_STORAGE_PROVIDER=r2`) or Neon Object Storage
          │                 Role-authorized booking documents & 87-asset brand archive
          │
          └──────────────► EXTERNAL ADAPTERS & MODEL GATEWAYS
                            Clerk, Resend, Stripe HMAC webhook, Contract Bearer webhook,
                            optional Google Calendar webhook, Firecrawl, AI Gateway / SubQ,
                            OmniRoute HTTPS `/v1`
```

## Single Persistence & Transaction Model
Neon PostgreSQL 18 (`db/neon.ts`, `db/neon-schema.ts`) is the sole database. Business commands run inside a database transaction with their audit record. Storage writes use compensating cleanup if persistence fails. Client retries carrying a `submissionKey` are deduplicated by the partial unique index `audit_command_retry_unique`.

## Private Storage Boundary (Cloudflare R2 S3 HTTPS)
Private client documents and the 87-file `brand-archive/` vault live in Cloudflare R2 (`dj-ys-media` or `dj-ys-files` via `https://<account_id>.r2.cloudflarestorage.com/`) when `DJYS_STORAGE_PROVIDER=r2`, or Neon Object Storage when unset. Public bucket access is disabled. Uploads validate size (`<= 15 MB`) and MIME type before writing to S3/R2 and clean up orphaned keys on database rollback. Downloads stream through Next.js Route Handlers only after capability and membership checks succeed.

## Identity, RBAC & Session Isolation
- **Staff:** `DJYS_BOOTSTRAP_OWNER_SUBJECT` identifies the primary `owner`. Additional staff require an active `staff_members` row matching both `clerk_user_id` and verified `email`. Non-finance roles (`sales`, `operations`, `content`, `staff`) never receive revenue, payment schedule, or financial document data.
- **Client Portal:** First authenticated sign-in matching an `invited` `portal_memberships` email atomically binds `clerk_user_id` and transitions to `accepted`. All subsequent requests require that `clerk_user_id`. The `planner` role is stripped of all payment totals, schedules, and financial documents (`contract`, `invoice`).
- **Eve Agents:** Short-lived HS256 JWTs (`jose`) authenticate `/eve/customer/v1/*` (`30m`) and `/eve/operations/v1/*` (`10m`). `eve_session_owners` binds `(session_id, channel, principal_id)` on `session.started` and verifies ownership on every turn, approval, and stream.
