# Feature Matrix

| Area | Included | Persistence / boundary |
|---|---:|---|
| Cinematic public homepage | Yes | DOM + one progressive WebGL canvas |
| Weddings, corporate, live routes | Yes | Server-rendered public pages |
| Inquiry form | Yes | D1 contacts, group, lead, attribution, task, automation, audit |
| Anti-bot / rate limiting | Yes | Honeypot, idempotency key, hashed D1 windows |
| Master calendar | Yes | D1 events, holds, blocks, ICS, optional write-through webhook |
| CRM pipeline | Yes | Stages, priority, assignment, next action, notes, exports |
| Reports | Yes | Source, funnel, revenue mix, SLA, portal readiness, risk |
| Team access | Yes | Sign in with ChatGPT + staff roles; owner-controlled changes |
| Packages | Yes | Internal server records; public display remains approval-gated |
| Proposals | Yes | Server totals, public token, expiration, viewed/accepted states |
| Contracts | Adapter | Provider metadata and verified webhook status |
| Payment schedules | Yes | D1 status and external reconciliation; no card entry in Site |
| Bookings | Yes | Commercial, contract, payment, event, and portal status |
| Client portal | Yes | Role-protected event planning workspace |
| Questionnaire | Yes | Versioned JSON response and submission state |
| Timeline | Yes | Actor-aware shared event schedule |
| Music planning | Yes | Must-play, request, do-not-play, moment metadata |
| Vendors | Yes | Role-scoped event directory |
| Private documents | Yes | R2 object + D1 metadata + server authorization |
| Messages | Yes | Booking-scoped staff/client communication |
| Live events | Yes | Show records, public event pages, tickets, expiry state |
| Guest lists | Yes | Capacity, duplicate control, consent, check-in, export |
| Claims and rights | Yes | Evidence, rights, public status, review date, instant unpublish |
| Automations | Yes | Durable run records, retry controls, state-aware design |
| Email | Adapter | Resend receipt, alert, invitation flows |
| Analytics model | Yes | Attribution records and admin reporting foundation |
| Audit history | Yes | Every protected mutation and major public action |
| Sitemap / robots / metadata | Yes | Dynamic Next metadata routes |
| Accessibility | Yes | Keyboard, focus, reduced motion, static canvas fallback |
| Health diagnostics | Yes | Protected `/api/admin/health` endpoint |
