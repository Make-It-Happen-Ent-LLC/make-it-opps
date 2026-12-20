# Integrations

All secrets belong in ChatGPT Sites settings. Never commit or paste real secrets into the package.

## Resend

Environment:

```text
RESEND_API_KEY
RESEND_FROM_EMAIL
INQUIRY_NOTIFICATION_EMAIL
```

Included flows:

- visitor inquiry receipt;
- internal lead notification;
- portal invitation.

The code returns explicit `disabled`, `sent`, or `failed` delivery status so a missing provider does not silently appear successful.

## Calendar

### Private ICS subscription

```text
CALENDAR_FEED_TOKEN
```

Subscribe to:

```text
https://<site>/api/calendar/ics?token=<token>
```

The feed includes D1 calendar records but never exposes a private third-party calendar directly.

### Write-through webhook

```text
GOOGLE_CALENDAR_WEBHOOK_URL
GOOGLE_CALENDAR_WEBHOOK_SECRET
```

The adapter posts `create`, `update`, or `delete` plus the internal event record to a controlled Google Apps Script, n8n, Make, Zapier, or custom endpoint. The external ID can be written back to D1.

## Contracts

```text
CONTRACT_WEBHOOK_SECRET
```

Use a real e-sign provider rather than building a legally significant signature engine inside the Site. Store provider ID, signer roles, status timestamps, final private-document key, proposal version, and audit events.

## External payments

```text
STRIPE_WEBHOOK_SECRET
```

The included Stripe endpoint is for verified reconciliation only. The Site stores:

- proposal totals;
- deposit/final-payment schedules;
- due dates;
- pending/processing/paid/refunded state;
- provider session/reference metadata;
- webhook audit history.

Actual payment collection must happen through an approved third-party hosted processor or external payment link. Do not add raw card fields or secret-key checkout creation to the public Site.

## R2 private files

The `FILES` binding is declared in `.openai/hosting.json`. Upload metadata is stored in D1. Downloads validate staff or client membership before reading the R2 object.

## Analytics (cookieless: first-party log + Vercel Web Analytics)

Two layers, same five event names: `page_view`, `booking_started`, `booking_completed`,
`cta_clicked`, `media_played`. They are emitted from `app/components/ConversionEvents.tsx`
(page views on every App Router pathname change, booking-CTA clicks, media plays) and
`app/components/AvailabilityForm.tsx` (booking start/complete). Private and auth surfaces are
skipped client-side: `/admin`, `/portal`, `/proposal`, `/api`, `/account`, `/eve`, `/login`,
`/sign-out`, `/signin-with-chatgpt`, `/signout-with-chatgpt` and `/callback`.
Full privacy boundary: `docs/SECURITY_AND_PRIVACY.md`. Canonical data contract — event catalogue, payload
rules, `POST /api/analytics` status codes (`201`/`202`/`400`/`403`/`413`/`415`/`429`, `no-store`),
`audit_events` column types (incl. `created_at` being UTC text), privacy boundary, validated sample SQL and
the proposed 180-day retention — is [`docs/ANALYTICS-EVENTS.md`](ANALYTICS-EVENTS.md).

### First-party conversion log → Neon `audit_events`

`POST /api/analytics` accepts `{"name": "<event>", "path": "/...", "room": "wedding|corporate|arena|live|private|"}`,
rate-limits at 100 events per 10 minutes per hashed visitor fingerprint, and inserts an
`audit_events` row: `actor_email = 'anonymous'`, `action` = event name, `entity_type = 'conversion'`,
`entity_id` = page path, `data_json = {"room": ...}`, `created_at` (UTC text,
`YYYY-MM-DD HH24:MI:SS`). Uses Neon when `DATABASE_URL` is set, otherwise the D1 binding.
Accepted status contract (PR #69): `201 {"ok":true}` when recorded; `202 {"ok":false,"recorded":false}` when
storage or the rate limiter is unavailable (never a 5xx — replaces the earlier `503`); `400`/`403`/`413`/`415`/`429`
for invalid payload, origin, size, content type and rate limit. See `docs/ANALYTICS-EVENTS.md` for the full table.

```bash
curl -s -X POST -H 'content-type: application/json' \
  -d '{"name":"page_view","path":"/","room":""}' \
  https://<host>/api/analytics
# → 201 {"ok":true}
```

Read the funnel on the target environment's Neon branch (note `created_at` is text, so compare
with `to_char`, not `now() - interval`):

```sql
SELECT action, count(*) AS events
FROM audit_events
WHERE entity_type = 'conversion'
  AND created_at >= to_char((now() AT TIME ZONE 'UTC') - interval '1 day', 'YYYY-MM-DD HH24:MI:SS')
GROUP BY action
ORDER BY events DESC;
```

### Vercel Web Analytics

- **Enablement is a dashboard toggle, not an env var.** Vercel dashboard → project
  `dj-ys-official` → **Analytics** → enable Web Analytics. (Enabled during the SEO/analytics pass;
  `webAnalytics.enabledAt` is set on the project.) There is nothing to add to `.env` or to the
  Vercel environment variables.
- **Code gating: Vercel's built-in `VERCEL` variable only.** `app/layout.tsx` renders
  `<Analytics />` from `@vercel/analytics/next` only when `process.env.VERCEL` is truthy — Vercel
  sets that automatically on every deployment and it is absent locally. Do not add a `VERCEL`
  variable yourself.
- **Custom events:** `trackConversion()` mirrors every event to
  `track(name, { path, room? })` with the same names and path-only payload. Locally `track()` is a
  no-op because the script is not loaded.
- **Where to look:** Project → Analytics → Visitors / Page Views; custom events appear after
  production traffic.
- **Privacy:** provided by Vercel, cookieless, no cross-site identifiers; only event name, path and
  optional room are sent. Do not add ad pixels, remarketing tags or other third-party trackers on
  top of this without a privacy review.

## Public URL

```text
PUBLIC_SITE_URL
```

Set this before launch so sitemap URLs, canonical/Open Graph URLs, `robots.txt`, portal
invitations, and generated links use the real host. Current Production value (Release 1) is the
interim host `https://dj-ys-sites-migration.vercel.app`. When a custom domain replaces it
(`https://djysofficial.com` is pending owner approval): change `PUBLIC_SITE_URL` in Vercel
Production, **redeploy Production** (env changes only apply to new deployments), update the GitHub
`PRODUCTION_URL` repo variable for the uptime check, and re-submit
`https://<domain>/sitemap.xml` in Google Search Console. Step-by-step owner guide:
`docs/DJYS-OWNER-HANDOFF.md`.
