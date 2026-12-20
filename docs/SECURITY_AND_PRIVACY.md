# Security and Privacy

## Implemented controls

- TypeScript strict mode
- Zod validation at public and protected API boundaries
- Sign in with ChatGPT identity headers
- server-side staff and portal authorization
- owner-only staff management
- D1 idempotency keys for inquiries
- hashed, windowed D1 rate limits for public submissions
- honeypot fields on inquiry and guest-list forms
- webhook signature verification
- trusted server-owned proposal and payment amounts
- R2 document authorization through D1 metadata
- audit events for public, admin, portal, and webhook actions
- anonymous conversion telemetry: same-origin JSON `POST /api/analytics` with a 512-byte body cap; stores only event name, pathname and optional room enum in `audit_events` (`actor_email='anonymous'`, `entity_type='conversion'`), never IP, user agent, cookie, email or phone
- private routes excluded from robots and sitemap
- no secrets in source

## Data classification

### Public

Approved website copy, public event information, approved credential wording, and rights-cleared media.

### Business confidential

Lead details, proposal values, event notes, attribution, tasks, integration state, and reports.

### Client private

Questionnaires, timelines, music preferences, messages, vendor details, contract metadata, payment status, and private documents.

### Never store in this Site

- payment-card numbers, CVV, or raw card-entry data;
- protected health information;
- provider secret keys in database rows or client code;
- identity documents unless a separate approved need and retention policy exists.

## Launch decisions still required

- privacy notice and retention schedule;
- data deletion and access-request process;
- approved client/member roles;
- vendor processor terms;
- public claim and logo/media permissions;
- production incident and account-recovery owner.
