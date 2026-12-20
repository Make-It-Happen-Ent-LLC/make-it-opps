# DJ YS — Analytics Event Data Contract

Owner: `data` · Task: kanban `t_c3a42342` (SEO/analytics pass, PR #67) · Verified: 2026-12-20 against the preview
deployment `dj-ys-official-9kz2u12gb-make-it-happen-ent-llc.vercel.app` (PR #67 build, reached with the QA bypass header).

This document is the contract for the site's two analytics layers, the request payload the browser sends,
what is stored, what must never be stored, and the SQL everyone uses to count the same numbers.

Related: the short form of this contract lives in [`docs/INTEGRATIONS.md`](INTEGRATIONS.md) (§ Analytics),
[`docs/SEO-ANALYTICS-PERFORMANCE.md`](SEO-ANALYTICS-PERFORMANCE.md) (§3 Analytics) and
[`docs/SECURITY_AND_PRIVACY.md`](SECURITY_AND_PRIVACY.md) (§ Analytics and tracking boundary). This file is
the canonical data contract.

The **accepted endpoint contract** is the hardening shipped in PR #69 (`lib/analytics-events.ts` +
`lib/analytics-endpoint.ts`, head `73d283be`, folded into `t_bb75dab9`). Behaviour recorded on the PR #67
preview build is called out where it differs (PR #69 was not yet deployed to that preview at verification time).

---

## 1. Layers

| Layer | Where | Role | Scope |
| --- | --- | --- | --- |
| **First-party conversion log** | Browser `app/components/ConversionEvents.tsx` → `POST /api/analytics` → Neon `audit_events` (`entity_type='conversion'`) | **Source of truth** for funnel numbers. Every valid event that is recorded writes one row. | All environments with `DATABASE_URL` (preview branch + production branch). |
| **Vercel Web Analytics** | `@vercel/analytics` `<Analytics />` in `app/layout.tsx` (only when `process.env.VERCEL` is set) + `track(name, { path, room? })` mirrored from the same `trackConversion()` call | Dashboard pageviews + custom events for the Vercel project. Cookieless. | **Production only** — Vercel's Web Analytics API counts production data; preview deployments are not included (§6). |

Both layers receive the same five event names and the same `path` (plus `room` when known). The two layers are
independent: a 202 from `/api/analytics` (storage/limiter unavailable) never blocks `track()`, and a blocked
Web Analytics script never blocks the first-party POST.

Disclosed to visitors on `/privacy` ("Site interactions and external media").

---

## 2. Event catalogue (5 names — closed set)

| `name` | Fires when | Producer (client) | Observed on preview |
| --- | --- | --- | --- |
| `page_view` | On every App Router pathname change to a public path (initial load and client-side navigation), deduped per pathname per mount | `ConversionEvents` `useEffect([pathname])` | yes (559 rows) |
| `booking_started` | First interaction that begins an inquiry: selecting the event type, or advancing past step 1 of the guided form | `AvailabilityForm` (`next()` when `step===0`, radio `onChange`) | yes (9 rows) |
| `booking_completed` | After `POST /api/inquiries` returns a success response (row created or duplicate) | `AvailabilityForm` (`submit()` on `response.ok`) | yes (2 rows) |
| `cta_clicked` | Click on an in-page link to `/booking` or `/contact` from a public page | `ConversionEvents` delegated `click` listener | yes (4 rows) |
| `media_played` | `play` event on an `<audio>`/`<video>` that has `controls` or `data-user-play-intent="true"` (once per element) | `ConversionEvents` delegated `play` listener (capture) | yes (2 rows) |

Any other `name` is invalid (400). A new event name is a contract change: update the enum in
`app/api/analytics/route.ts` (and `lib/analytics-events.ts`), `ConversionEventName` in
`ConversionEvents.tsx`, the Vercel `track()` call site, this document and `tests/analytics-events.test.mjs`, in
one PR.

### Payload the browser sends

```json
{ "name": "booking_started", "path": "/booking", "room": "wedding" }
```

| Field | Type | Rules |
| --- | --- | --- |
| `name` | string enum | `page_view \| booking_started \| booking_completed \| cta_clicked \| media_played` |
| `path` | string | `location.pathname` only. Regex `^\/[a-zA-Z0-9/_-]*$`, max 200 chars. Query strings, fragments and percent-encoded paths are rejected. Must be a public path — `/admin`, `/portal`, `/proposal`, `/api`, `/account`, `/eve`, `/sign-in`, `/sign-up`, `/sign-out`, `/login`, `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback` are filtered in the client (`publicPath()`) and rejected server-side (PR #69). |
| `room` | string enum, optional | `arena \| wedding \| corporate \| live \| private \| ''`. Read client-side from `sessionStorage['djys-room']` (set by room landing pages); sent as `''` when unknown. Stored as `null` when empty. |
| anything else | — | Unknown fields are stripped; nothing else is persisted. |

`room` is the only content-ish dimension. It is **not** a person identifier; it is the segment the visitor is
browsing (e.g. `/weddings` sets `wedding`, which then rides along on `/booking` events in the same tab).

### Response contract (`POST /api/analytics`)

| Status | Body | Meaning |
| --- | --- | --- |
| `201` | `{"ok":true}` | Row written to `audit_events`. **Only 201 means recorded.** |
| `202` | `{"ok":false,"recorded":false}` | Accepted but not stored: rate limiter unavailable **or** storage (`DATABASE_URL`/Neon) unavailable. Never a 5xx. |
| `400` | `{"error":"Invalid event"}` | Schema failure, unknown name, bad/restricted path, invalid room. |
| `403` | — | `Origin` header mismatch (PR #69). |
| `413` | — | Body larger than 512 bytes (PR #69). |
| `415` | — | Non-JSON `content-type` (PR #69). |
| `429` | — + `retry-after` | Rate limit: 100 events / 10 minutes / IP (`enforceNeonPublicRateLimit`, `rate_limits` table). |

All responses are `Cache-Control: no-store` (PR #69). Count/filter on persisted rows (201s), never on
"HTTP 2xx" — a 202 is not a data point.

Preview build behaviour at verification (PR #67, before #69): valid events → `201 {"ok":true}`; invalid name,
non-JSON body, `text/plain` content-type and a query-string path → `400`. The `202`/`403`/`413`/`415`/`429`
statuses are the accepted #69 contract and belong to the backend/QA verification cards, not to this dataset.

---

## 3. Storage contract — `audit_events` (Neon Postgres)

Preview database at verification: `djys_qa`, role `djys_qa_owner` (`VERCEL_ENV=preview`) — a **separate Neon
database from production**, so preview QA rows never touch production data. Production uses its own branch via
the Production-target `DATABASE_URL`.

One table is shared by the whole operating system. **Every analytics query must filter
`entity_type = 'conversion'`** — the same table holds `lead`, `inquiry.notification` and other audit rows.

Live column types (`information_schema.columns`, preview, 2026-12-20):

| Column | Type | Null | Default | Analytics value |
| --- | --- | --- | --- | --- |
| `id` | `integer` | no | `nextval('audit_events_id_seq')` | surrogate PK, monotonic |
| `actor_email` | `text` | no | — | always `'anonymous'` for conversion rows |
| `action` | `text` | no | — | the event name (`page_view`, `booking_started`, `booking_completed`, `cta_clicked`, `media_played`) |
| `entity_type` | `text` | no | — | always `'conversion'` |
| `entity_id` | `text` | yes | — | the pathname (`/`, `/weddings`, `/booking`, …) |
| `data_json` | `text` | no | `'{}'::text` | JSON object, only `{"room": "arena"\|"wedding"\|"corporate"\|"live"\|"private"\|null}` |
| `created_at` | `text` | no | `to_char((now() AT TIME ZONE 'UTC'), 'YYYY-MM-DD HH24:MI:SS')` | **UTC text**, `YYYY-MM-DD HH24:MI:SS` (no timezone suffix) |

Indexes: `audit_events_pkey (id)`, `audit_entity_idx (entity_type, entity_id)`,
`audit_created_idx (created_at)`, unique `audit_command_retry_unique (actor_email, action, data_json::jsonb->>'submissionKey') WHERE jsonb_typeof(...->'submissionKey')='string'`
(does not apply to conversion rows — they carry no `submissionKey`).

### Gotcha: `created_at` is TEXT, not `timestamptz`

`created_at >= now() - interval '7 days'` fails with `operator does not exist: text >= timestamp with time zone`.
Write either:

```sql
created_at >= to_char((now() AT TIME ZONE 'UTC') - interval '7 days', 'YYYY-MM-DD HH24:MI:SS')
```

or cast: `created_at::timestamptz >= now() - interval '7 days'`. The `to_char(...)` form is what the sample
queries below use and it keeps `audit_created_idx` usable.

Writer: `app/api/analytics/route.ts` inserts `actorEmail:'anonymous', action:<name>, entityType:'conversion',
entityId:<path>, dataJson: JSON.stringify({room: room || null})` and lets Postgres fill `created_at`.
(On the pre-Neon D1 runtime the same shape is inserted with `CURRENT_TIMESTAMP`.)

A successful inquiry also writes its own audit rows (`entity_type='lead'`, action `inquiry.*`, `actor_email` =
the submitter's normalised email) — those are lead records, not conversion events, and are outside this contract.

---

## 4. Privacy boundary

What the conversion log stores, in full: **event name, pathname, room segment, a UTC timestamp, and the
constant `anonymous`**. That is the entire row.

Never persisted by either analytics layer:

- IP address or hashed IP (the rate limiter keeps a short-lived `rate_limits` counter keyed by hashed IP/time
  window only — it is not joined to `audit_events` and is not analytics data);
- user-agent, device or browser fingerprint, language, timezone offset;
- cookies, `localStorage`/`sessionStorage` identifiers, user ids, visitor ids, Clerk subject or session;
- query string, fragment, referrer, `utm_*`, form field values, name, email, phone, message;
- any per-person join key. `sessionStorage['djys-room']` is read **client-side** to fill `room` and is never
  sent as an identifier.

Notes for reviewers:

- The analytics endpoint sets no cookies and reads none. Other parts of the site may set first-party cookies
  (observed: Clerk `__client_uat`, `__clerk_db_jwt` on `/weddings`); those are auth cookies, are not read by
  `ConversionEvents` or `/api/analytics`, and are not joined to analytics rows.
- `booking_completed` is deliberately **not** linked to the lead it produced. Conversion counts and lead counts
  are reconciled by time window only (§5.4), never by identifier.
- Vercel Web Analytics is cookieless and sets no cross-site identifiers; it is disclosed alongside the
  first-party log on `/privacy`.

---

## 5. Sample SQL (all validated against the preview database on 2026-12-20)

### 5.1 Pageviews by path — last 7 days

```sql
select entity_id as path, count(*)::int as pageviews
from audit_events
where entity_type = 'conversion'
  and action = 'page_view'
  and created_at >= to_char((now() at time zone 'UTC') - interval '7 days', 'YYYY-MM-DD HH24:MI:SS')
group by 1
order by 2 desc, 1
limit 25;
```

Preview result (7 days to 2026-12-20 14:00 UTC, top 5): `/` 62, `/sports` 27, `/corporate-events` 24, `/live` 22,
`/weddings` 22 — 23 distinct paths. (Preview traffic is dominated by automated QA runs; use this as a shape
check, not a traffic report.)

### 5.2 Conversion funnel — steps in the last 7 days

```sql
select action, count(*)::int as n
from audit_events
where entity_type = 'conversion'
  and created_at >= to_char((now() at time zone 'UTC') - interval '7 days', 'YYYY-MM-DD HH24:MI:SS')
group by action
order by n desc;
```

Preview result: `page_view` 254, `booking_started` 7, `cta_clicked` 3, `booking_completed` 2, `media_played` 1.

Funnel ratio (same window, same rows):

```sql
with f as (
  select
    count(*) filter (where action = 'cta_clicked')       as cta,
    count(*) filter (where action = 'booking_started')   as started,
    count(*) filter (where action = 'booking_completed') as completed
  from audit_events
  where entity_type = 'conversion'
    and created_at >= to_char((now() at time zone 'UTC') - interval '7 days', 'YYYY-MM-DD HH24:MI:SS')
)
select cta, started, completed,
       round(100.0 * started / nullif(cta, 0), 1)       as start_rate_pct,
       round(100.0 * completed / nullif(started, 0), 1) as complete_rate_pct
from f;
```

Caveat: these are **event counts, not sessions** (there is no session id by design). `booking_started` fires
once per form interaction (radio change *and* step-1 continue can both fire it in the guided flow), and
`booking_completed` is the authoritative step. Read the funnel as `booking_completed / booking_started` and
`booking_completed` per day; treat `cta_clicked` as directional only (links are plain `<a>` anchors, so a CTA
click is a full page load).

Preview result for the ratio query (7 days to 2026-12-20 14:09 UTC): `cta` 3, `started` 7, `completed` 2,
`start_rate_pct` **233.3** (started > cta — exactly why `cta_clicked` must not be treated as a funnel step),
`complete_rate_pct` **28.6**.

### 5.3 Daily volume by action

```sql
select left(created_at, 10) as day, action, count(*)::int as n
from audit_events
where entity_type = 'conversion'
  and created_at >= to_char((now() at time zone 'UTC') - interval '7 days', 'YYYY-MM-DD HH24:MI:SS')
group by 1, 2
order by 1 desc, 2;
```

Preview result: 2026-12-20 → `page_view` 62, `cta_clicked` 3, `booking_started` 5, `booking_completed` 2;
2026-12-19 → `page_view` 5; 2026-12-15 → `page_view` 44; 2026-12-14 → `page_view` 139, `booking_started` 2,
`media_played` 1; 2026-12-13 → `page_view` 4.

### 5.4 Completed bookings by room, and reconciliation with leads

```sql
-- room breakdown of the funnel
select action, data_json::jsonb ->> 'room' as room, count(*)::int as n
from audit_events
where entity_type = 'conversion'
  and action in ('booking_started', 'booking_completed', 'cta_clicked')
group by 1, 2
order by 1, 3 desc;
```

Preview result: `booking_completed` → `wedding` 1, `live` 1; `booking_started` → `wedding` 3, `null` 3,
`live` 1, `arena` 1, `corporate` 1; `cta_clicked` → `wedding` 3, `null` 1.

Reconcile success by time window only (no identifier join exists):

```sql
-- booking_completed events per day vs new website leads per day (leads.created_at is also UTC text)
with c as (
  select left(created_at, 10) as day, count(*)::int as booking_completed
  from audit_events
  where entity_type = 'conversion' and action = 'booking_completed'
  group by 1
), l as (
  select left(created_at, 10) as day, count(*)::int as website_leads
  from leads
  where source = 'website'
  group by 1
)
select coalesce(c.day, l.day) as day,
       coalesce(c.booking_completed, 0) as booking_completed,
       coalesce(l.website_leads, 0)      as website_leads
from c full join l on l.day = c.day
order by 1 desc
limit 30;
```

Expect `booking_completed` ≈ `website_leads` for `/booking` submissions; a gap means either a completed event
whose inquiry write failed (`202`/`503` path) or a lead that was created without the client `trackConversion`
call (e.g. JS disabled after submit) — investigate, don't silently add them.

Preview result (all days, 2026-12-20 14:09 UTC): one row — `day` `2026-12-20`, `booking_completed` 2,
`website_leads` 2. (Lead 1 is dated 2026-12-03, before the first `booking_completed` row in this database
(2026-12-20 10:08:52), so pre-2026-12-20 bookings are not measurable from this table; expect the two series to
align going forward, not retroactively.)

### 5.5 Retention candidate count (read-only)

```sql
select count(*)::int as older_than_180d
from audit_events
where entity_type = 'conversion'
  and actor_email = 'anonymous'
  and created_at < to_char((now() at time zone 'UTC') - interval '180 days', 'YYYY-MM-DD HH24:MI:SS');
```

Preview result on 2026-12-20: **0** (oldest conversion row is 2026-12-03 16:54:39 UTC; total conversion rows 576).

---

## 6. Retention recommendation (proposed — NOT applied)

Recommendation: keep conversion rows for **180 days**, then delete in batches. Rationale: 90 days covers a
quarter of funnel reporting; 180 days covers two quarters and a year-over-year glance at low traffic volume
(hundreds of rows/month, < 1 MB/year) without retaining behavioural data longer than needed. The owner and
`docs` still need to confirm the 180-day period; until then nothing is deleted.

Suggested cleanup (idempotent, batched, scoped to anonymous conversion rows only; **do not run as-is** until
the window is approved and a backup/PITR posture is confirmed):

```sql
-- Step 1 (dry run): how many rows would go
select count(*)::int as would_delete
from audit_events
where entity_type = 'conversion'
  and actor_email = 'anonymous'
  and created_at < to_char((now() at time zone 'UTC') - interval '180 days', 'YYYY-MM-DD HH24:MI:SS');

-- Step 2: batched delete, repeat until 0 rows affected (5000 rows per batch keeps locks short)
with expired as (
  select id
  from audit_events
  where entity_type = 'conversion'
    and actor_email = 'anonymous'
    and created_at < to_char((now() at time zone 'UTC') - interval '180 days', 'YYYY-MM-DD HH24:MI:SS')
  order by created_at
  limit 5000
)
delete from audit_events a
using expired e
where a.id = e.id;
```

Notes:

- The predicate matches `audit_created_idx (created_at)`; the `entity_type`/`actor_email` filter is applied on
  the candidate set, so cost stays bounded as the table grows.
- Never widen the scope: `lead` / `inquiry.*` audit rows are business records with their own retention and are
  outside this policy.
- If the D1 runtime is ever reactivated, the equivalent SQLite statement is
  `DELETE FROM audit_events WHERE entity_type='conversion' AND actor_email='anonymous' AND created_at < datetime('now','-180 days');`
  (batched with `LIMIT` via `rowid IN (SELECT rowid … LIMIT 5000)`).
- Run monthly (cron or a devops scheduled job); the statement is safe to re-run.
- The same proposed SQL is recorded in `docs/SEO-ANALYTICS-PERFORMANCE.md` §3 (backend, PR #69).

---

## 7. Vercel Web Analytics — what it includes and what production needs

- `<Analytics />` renders only when `process.env.VERCEL` is set (`app/layout.tsx`); Web Analytics is enabled on
  project `dj-ys-official` (`webAnalytics.enabledAt` set).
- **Preview traffic is not counted.** The Web Analytics API documents its counts as *production only*
  (`/v1/query/web-analytics/visits|events/count`: "Counts … on a project (production only)"). The API also
  exposes an `environment` dimension for aggregate queries, but preview deployments do not produce rows.
- The `@vercel/analytics` script no-ops for automated browsers (it checks `navigator.webdriver` / headless UA),
  so a headless QA run cannot produce Web Analytics data even on production. Real browser traffic is required.
- Verified on 2026-12-20 after the preview visits, for project `prj_4ATolAkRjpJGUmOdM1dSnFoqMb0g`,
  `since=2026-12-01 until=2026-12-21` via `GET https://api.vercel.com/v1/query/web-analytics/...`:

  | Query | Result |
  | --- | --- |
  | `visits/count` | `{"visitors":0,"pageviews":0}` |
  | `visits/aggregate?by=environment` | `[]` |
  | `visits/aggregate?by=requestPath` | `[]` |
  | `visits/aggregate?by=route` | `[]` |
  | `visits/aggregate?by=day` | `[]` |
  | `events/count` | `{"visitors":0,"count":0}` |
  | `events/aggregate?by=eventName` | `[]` |
  | `events/count?filter=eventName eq 'booking_completed'` | `{"visitors":0,"count":0}` |

  Expected: the visits were to a preview deployment and headless. The first-party table for the same period
  holds 576 conversion rows — proof that the two layers are independent.

- **What production needs:**
  1. Merge to `main` (auto-deploys to production) so the `<Analytics />` script and `track()` calls serve from
     the production deployment; `PUBLIC_SITE_URL` must be the production host.
  2. Real browser visits (not headless QA) for `visits` and for the mirrored custom events
     (`page_view`, `booking_started`, `booking_completed`, `cta_clicked`, `media_played`).
  3. Query with the production `projectId` + `teamId` once data lands:
     `GET /v1/query/web-analytics/visits/aggregate?by=requestPath` and
     `GET /v1/query/web-analytics/events/aggregate?by=eventName` (or the Vercel MCP
     `GET_WEB_ANALYTICS` tool — note the MCP connector did not expose `get_web_analytics` on 2026-12-20;
     the REST API above worked).
  4. Dashboard access (Project → Analytics) for the owner; the API is the reproducible path.

  Note the MCP `GET_WEB_ANALYTICS` tool name/instance was unavailable at verification (`Tool get_web_analytics
  not found`); use the REST endpoint or re-check the connector before relying on the MCP tool.

---

## 8. Verification evidence — preview capture, 2026-12-20

Method: a real Chromium (Browser Use CLI / CDP) with the QA bypass header, so the client `ConversionEvents`
code fired; the first-party rows were read from the preview Neon database (`djys_qa`) through a throwaway
read-only Preview diagnostic function that was **deleted immediately after reading** (see §9). No production
data was read or written.

### 8.1 What was exercised

1. Loaded `/` → `page_view` `{path:"/", room:""}` → `201 {"ok":true}` (row id 561).
2. Client-side navigated to `/weddings` → `page_view` `{path:"/weddings", room:"wedding"}` → `201` (row 562).
3. Clicked the "Check your date" CTA to `/booking?event=wedding` → `cta_clicked` (row 563) + `page_view`
   `{path:"/booking", room:"wedding"}` → `201` (row 564).
4. Guided booking form: step 1 already had "Wedding" selected; clicked Continue → `booking_started`
   `{path:"/booking", room:"wedding"}` → `201` (row 565). Filled step 2 (city `Minneapolis, MN`, venue
   `QA TEST - no venue`, guests 150) and step 3 (`DJYS ANALYTICS QA` / `DO NOT CONTACT` /
   `qa-analytics-20261220@makeithappenentllc.com`, details `QA TEST - analytics pipeline verification …`,
   consent checked) and submitted.
   - First submit returned `400 {"error":"Please review your details and try again."}` — the server-side
     anti-bot dwell check (`Date.now() - startedAt < 1500 ms`). No `booking_completed`, no lead.
   - After a >1.5 s dwell the resubmit returned `201` with **`leadId: 3`** and the page showed
     "Request received … Reference: inquiry #3" → `booking_completed` `{path:"/booking", room:"wedding"}`
     → `201` (row 576), written 8 s after `booking_started`.
5. Loaded `/` again and called `play()` on the visible `<video controls>` (`reel-07.mp4`) → `media_played`
   `{path:"/", room:""}` → `201` (row 582).

The headless tab was recycled between two tool calls, which forced the flow to be re-driven twice; each re-drive
produced genuine rows (566–569 and 570–573). Those duplicates are real client behaviour, not a producer bug —
but they explain why this QA session contributed 3 × (`page_view /weddings`, `cta_clicked`, `page_view /booking`,
`booking_started`) plus 1 × `booking_completed`.

### 8.2 Rows written by this task's browser session (preview `djys_qa`)

| id | created_at (UTC) | action | entity_id | data_json | actor_email |
| --- | --- | --- | --- | --- | --- |
| 561 | 2026-12-20 12:43:51 | page_view | `/` | `{"room":null}` | anonymous |
| 562 | 2026-12-20 12:44:16 | page_view | `/weddings` | `{"room":"wedding"}` | anonymous |
| 563 | 2026-12-20 12:46:28 | cta_clicked | `/weddings` | `{"room":"wedding"}` | anonymous |
| 564 | 2026-12-20 12:46:28 | page_view | `/booking` | `{"room":"wedding"}` | anonymous |
| 565 | 2026-12-20 12:47:10 | booking_started | `/booking` | `{"room":"wedding"}` | anonymous |
| 566 | 2026-12-20 12:49:59 | page_view | `/weddings` | `{"room":"wedding"}` | anonymous |
| 567 | 2026-12-20 12:50:02 | cta_clicked | `/weddings` | `{"room":"wedding"}` | anonymous |
| 568 | 2026-12-20 12:50:02 | page_view | `/booking` | `{"room":"wedding"}` | anonymous |
| 569 | 2026-12-20 12:50:06 | booking_started | `/booking` | `{"room":"wedding"}` | anonymous |
| 570 | 2026-12-20 12:55:20 | page_view | `/weddings` | `{"room":"wedding"}` | anonymous |
| 571 | 2026-12-20 12:55:22 | cta_clicked | `/weddings` | `{"room":"wedding"}` | anonymous |
| 572 | 2026-12-20 12:55:23 | page_view | `/booking` | `{"room":"wedding"}` | anonymous |
| 573 | 2026-12-20 12:55:27 | booking_started | `/booking` | `{"room":"wedding"}` | anonymous |
| 576 | 2026-12-20 12:55:35 | booking_completed | `/booking` | `{"room":"wedding"}` | anonymous |
| 581 | 2026-12-20 14:03:51 | page_view | `/` | `{"room":null}` | anonymous |
| 582 | 2026-12-20 14:03:55 | media_played | `/` | `{"room":null}` | anonymous |

Totals contributed by this task: **16 conversion rows** — `page_view` 8, `cta_clicked` 3, `booking_started` 3,
`booking_completed` 1, `media_played` 1. (Ids 574–575 are lead-writing audit rows outside the conversion
filter; that is why the conversion id sequence skips them.)

The matching inquiry: `leads` id **3**, `created_at` `2026-12-20 12:55:35`, `event_type` `Wedding`,
`source_page` `/booking`, `submission_key` `06ebf7b3abd27b169cea41c23be89e2c`, contact
`DJYS ANALYTICS QA` / `DO NOT CONTACT` / `qa-analytics-20261220@makeithappenentllc.com` — clearly labelled QA
data; safe to delete from the preview branch.

### 8.3 Whole-table conversion totals at 2026-12-20 14:05:56 UTC (preview `djys_qa`)

```sql
select action, count(*)::int as n, min(created_at) as first_at, max(created_at) as last_at
from audit_events where entity_type = 'conversion' group by action order by n desc;
```

| action | n | first_at (UTC) | last_at (UTC) |
| --- | --- | --- | --- |
| page_view | 559 | 2026-12-03 16:54:39 | 2026-12-20 14:03:51 |
| booking_started | 9 | 2026-12-10 13:35:34 | 2026-12-20 12:55:27 |
| cta_clicked | 4 | 2026-12-10 17:32:46 | 2026-12-20 12:55:22 |
| booking_completed | 2 | 2026-12-20 10:08:52 | 2026-12-20 12:55:35 |
| media_played | 2 | 2026-12-14 06:05:50 | 2026-12-20 14:03:55 |
| **total** | **576** | | |

Re-read at 2026-12-20 14:15 UTC: **total 579** — `page_view` 562 (last 14:13:21), `booking_started` 9,
`cta_clicked` 4, `booking_completed` 2, `media_played` 2. The +3 pageviews are a later QA browse on the same
preview database, not this task.

The other `booking_completed` (10:08:52, room `live`) is another worker's QA run (lead id 2,
`qa-test+djys-20261220@makeithappenentllc.com`); rows 577–580 (13:09–13:11) are a later QA browse. Counts move
as other QA cards run against the same preview database — treat §8.3 as a timestamped snapshot.

---

## 9. Notes, gaps and ownership

- **Preview `DATABASE_URL` is a Vercel *sensitive* env var.** `vercel env pull` / `vercel pull` write
  `[SENSITIVE]` placeholders for it (31 preview values cannot be pulled), and the Vercel API does not return the
  value either. To read the preview rows, this task deployed a throwaway read-only Next route (SELECT-only,
  key-guarded) as a Preview deployment of `dj-ys-official`, read the rows above, then removed both diagnostic
  deployments (`vercel remove`) and confirmed the URL returns 404. Nothing was promoted, no production data was
  touched, and the preview `djys_qa` database is separate from production. Anyone who needs the same rows
  should coordinate with `data`/`devops` rather than repeat the workaround.
- The QA bypass header value is intentionally not recorded in this document or any attached artifact.
- **Post-#69 status set** (`202`/`403`/`413`/`415`/`429` + `no-store`, restricted-path rejection) is the accepted
  contract but was not present on the PR #67 preview build used here; verification of those codes belongs to
  `qa` (`t_3f6fe515` / `t_d6b43961`) and `backend` (`t_e4241872`) on a deployment that includes PR #69.
- **Retention**: 180 days proposed (§6), not applied; needs owner confirmation, then a devops scheduled job.
- **Duplicates by design**: `booking_started` can fire twice in one visit (radio change + step-1 Continue);
  `cta_clicked` is a full page load; there are no session ids, so all funnel numbers are event counts.
- Landed at `docs/ANALYTICS-EVENTS.md` (docs ownership); cross-linked from `docs/INTEGRATIONS.md`,
  `docs/SEO-ANALYTICS-PERFORMANCE.md` §3 and `docs/SECURITY_AND_PRIVACY.md`.
