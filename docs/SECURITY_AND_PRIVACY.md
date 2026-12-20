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

## Analytics and tracking boundary

The site uses two cookieless analytics layers, both off private surfaces, with the same five
events: `page_view`, `booking_started`, `booking_completed`, `cta_clicked`, `media_played`.
What each layer stores in full, what is never persisted, the recommended retention window and the
validated SQL are in the canonical data contract [`docs/ANALYTICS-EVENTS.md`](ANALYTICS-EVENTS.md).

| | First-party conversion log | Vercel Web Analytics |
| --- | --- | --- |
| Where data lives | Neon `audit_events` (`entity_type = 'conversion'`) via `POST /api/analytics` | Vercel dashboard (project `dj-ys-official`) |
| When it runs | Always (no client env gating) | Only on Vercel deployments (`process.env.VERCEL` set) |
| What is stored | event name, path, optional room label, timestamp, `actor_email = 'anonymous'` | event name, path, optional room label + Vercel's aggregate page-view counts |
| Cookies / identifiers | none; no user id, email or form content in the row | cookies: none; no cross-site identifiers |

- Event names, paths (path only, no query string — pattern-restricted server-side) and the optional
  room label (`wedding`, `corporate`, `arena`, `live`, `private`) are the only event payload.
- Abuse protection for `/api/analytics` (100 events / 10 minutes) keys a short-lived counter on a
  truncated SHA-256 hash of `salt + IP + user agent`; raw IP addresses and user agents are not
  stored in `audit_events`.
- Private surfaces are excluded from tracking client-side: `/admin`, `/portal`, `/proposal`,
  `/api`, `/account`, `/eve`, `/login`, `/sign-out`, `/signin-with-chatgpt`, `/signout-with-chatgpt`
  and `/callback`.
- `/privacy` ("Site interactions and external media") discloses both layers so visitors know page
  views and booking events are recorded without analytics cookies.
- **Not permitted without a new privacy review:** advertising or remarketing pixels, heatmaps,
  session recording, cross-site identifiers, or attaching inquiry form contents to analytics
  events.
- **Retention:** analytics rows sit in `audit_events` and follow the same retention schedule as
  other audit data; the retention period is still an owner decision (below).

## Launch decisions still required

- privacy notice and retention schedule (including the analytics retention period);
- data deletion and access-request process;
- approved client/member roles;
- vendor processor terms;
- public claim and logo/media permissions;
- **public contact details (phone, email, address) to publish in LocalBusiness structured data** —
  intentionally withheld until the owner confirms the exact values;
- **Google Business Profile claim and verification** (owner-only Google action);
- **custom domain approval** (`djysofficial.com`, currently pending);
- production incident and account-recovery owner.
