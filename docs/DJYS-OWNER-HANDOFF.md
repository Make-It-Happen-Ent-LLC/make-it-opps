# DJ YS — Owner Handoff: Search, Analytics and Speed

**Read time: about 4 minutes.** This note explains what the SEO / analytics / performance pass
changes for the site in plain language, how to see what it is doing, and what decisions are still
yours to make. Engineering detail lives in `docs/SEO-ANALYTICS-PERFORMANCE.md`.

> **Status:** these changes are in PR #67, stacked on the pages/booking pass (PR #64). They take
> effect on the public site when both PRs merge and Vercel deploys `main`. Until then the live site
> keeps its previous behaviour. Checks below were run against the branch preview.
> **Release 1 host:** `https://dj-ys-sites-migration.vercel.app` (interim Vercel address).
> `djysofficial.com` is **not bought yet** — see "Decisions we need from you".

## 1. What changed for being found on Google

- **Every public page has its own search listing.** A unique title, description, share image
  (1200×630) and canonical address, so Google and social previews show the right wording per page
  instead of one generic site description.
- **Google is told what the business is.** The homepage and service pages carry structured data
  (schema.org) that names Jordan Townsend / DJ YS, Make It Happen Entertainment as a local
  entertainment business, the website, and a `Service` for weddings, corporate events, sports,
  live and private events. It lists the service area (Minneapolis, Saint Paul, Twin Cities
  metropolitan area, Minnesota), links the public social profiles, and points to `/booking` as the
  booking contact.
- **Nothing invented.** We deliberately left out a street address, phone number, public email,
  price range and review rating — those values are not published anywhere else on the site and the
  site is form-first. Putting them in structured data before you confirm them would be a made-up
  claim. Adding them later is a small, contained code change once you decide the values (below).
- **A sitemap and robots rules.** `sitemap.xml` lists the 17 public pages (plus any published
  blog posts); `robots.txt` invites search engines in and keeps them out of `/admin`, `/portal`,
  `/api`, `/proposal`, `/mcp`, sign-in/callback routes and `/unauthorized`. Preview deployments
  return an empty sitemap and tell search engines not to index, so test builds never compete with
  the real site.

## 2. How to see traffic and booking conversions

Two places, using the same five event names:

**A. Vercel dashboard (traffic overview).** Project `dj-ys-official` → **Analytics** tab. You get
visitors and page views, plus custom events once a production visit has happened. Web Analytics
was switched on for the project as part of this pass.

**B. Neon database (booking funnel — the source of truth).** Every event is also written
first-party to the `audit_events` table with `entity_type = 'conversion'`. The
`page_view` → `booking_started` → `booking_completed` counts show the full path from visit to
submitted inquiry.

The five events:

| Event | Fires when |
| --- | --- |
| `page_view` | A public page is viewed — including in-app navigations, not just full reloads |
| `booking_started` | The visitor first interacts with the booking form |
| `booking_completed` | The inquiry API accepts the submission |
| `cta_clicked` | A link to `/booking` or `/contact` is clicked |
| `media_played` | A visitor starts a user-playable audio/video element |

Counts for the last 7 days (paste into the Neon SQL console for the production branch):

```sql
SELECT action, count(*) AS events
FROM audit_events
WHERE entity_type = 'conversion'
  AND created_at >= to_char((now() AT TIME ZONE 'UTC') - interval '7 days', 'YYYY-MM-DD HH24:MI:SS')
GROUP BY action
ORDER BY events DESC;
```

Daily funnel for the last 30 days:

```sql
SELECT substring(created_at, 1, 10) AS day,
       count(*) FILTER (WHERE action = 'page_view')         AS page_views,
       count(*) FILTER (WHERE action = 'booking_started')   AS booking_starts,
       count(*) FILTER (WHERE action = 'booking_completed') AS booking_completions
FROM audit_events
WHERE entity_type = 'conversion'
  AND created_at >= to_char((now() AT TIME ZONE 'UTC') - interval '30 days', 'YYYY-MM-DD HH24:MI:SS')
GROUP BY 1
ORDER BY 1 DESC;
```

**By room** (wedding, corporate, sport/arena, live, private) — add `room` to the select:

```sql
SELECT COALESCE(NULLIF(data_json::jsonb ->> 'room', ''), '(none)') AS room,
       count(*) FILTER (WHERE action = 'page_view')         AS page_views,
       count(*) FILTER (WHERE action = 'booking_started')   AS booking_starts,
       count(*) FILTER (WHERE action = 'booking_completed') AS booking_completions
FROM audit_events
WHERE entity_type = 'conversion'
  AND created_at >= to_char((now() AT TIME ZONE 'UTC') - interval '30 days', 'YYYY-MM-DD HH24:MI:SS')
GROUP BY 1
ORDER BY room;
```

Notes: `created_at` is stored as UTC text (`YYYY-MM-DD HH24:MI:SS`), which is why the comparisons
use `to_char(...)` rather than `now() - interval`. The actual inquiry (name, contact details,
event details) is stored in `leads` — those personal details are never part of the event rows.

## 3. What is tracked, and what is not

Both layers are **cookieless**:

- **No analytics cookies, no cross-site identifiers, no user IDs or emails** in any event.
- The first-party row in Neon holds: event name, page path, optional room label, and a timestamp;
  the actor is the literal string `anonymous`. Abuse protection keeps a short-lived counter keyed
  by a salted hash of IP address + browser string (100 events per 10 minutes per visitor) — the
  raw IP and browser string are not stored in the row.
- The "room" label is read from your browser's `sessionStorage` (a tab-local value the site uses
  to remember which service the visitor was reading); it is cleared when the tab closes.
- Admin, portal, proposal, API, account, Eve and sign-in routes are never tracked.
- Vercel Web Analytics is Vercel's cookieless page-view service; its data lives in the Vercel
  dashboard under Vercel's privacy terms.
- The `/privacy` page now discloses both layers ("Site interactions and external media").
- Not present: ad pixels, remarketing tags, heatmaps, session recording, or cross-site tracking.

## 4. When the custom domain replaces the Vercel address

Release 1 ships on the interim host `https://dj-ys-sites-migration.vercel.app`, and
`PUBLIC_SITE_URL` (Vercel Production env var) points there, so canonical URLs, share links,
`robots.txt` and `sitemap.xml` all use it. When `djysofficial.com` (or another domain) is attached:

1. **Buy / attach the domain** to project `dj-ys-official` in Vercel, following its DNS
   instructions; point `www` at the apex with a redirect so only one host serves pages.
2. **Change `PUBLIC_SITE_URL`** in Vercel → project `dj-ys-official` → Settings → Environment
   Variables → Production, to `https://djysofficial.com` (exact host, no trailing slash).
3. **Redeploy Production.** Environment changes only reach a new deployment. Every canonical,
   share URL, sitemap entry and the `Sitemap:` line in `robots.txt` then switch to the new host.
4. **Update the `PRODUCTION_URL` GitHub repo variable** to the same https URL so the hourly uptime
   check watches the new host.
5. **Google Search Console:** verify the new domain property, then submit
   `https://djysofficial.com/sitemap.xml`. (The old Vercel host should redirect, not serve a
   duplicate copy of every page.)
6. **Spot-check:** open `https://djysofficial.com/robots.txt` and `/sitemap.xml` — every URL
   should use the new domain.

## 5. Decisions we need from you

1. **Public contact details for structured data.** Do you want a business phone, public email,
   and/or address published in the LocalBusiness data (and on the site)? If yes: exact values, and
   whether the address is service-area only (no street address shown publicly) or a public street
   address. Optional: a price range label such as `$$`. Until you say so, none of these are
   published.
2. **Google Business Profile.** Claim and verify the business listing (Google requires the owner
   to do the verification). Keep the name, phone and category consistent with the website. This
   is one of the highest-value actions for "DJ near me" searches.
3. **Custom domain.** Approving `djysofficial.com` costs **$11.90 for the first year** (auto-renews
   at $11.90/yr, non-refundable, billed to the team's Vercel payment method) and needs the
   registrant's **phone number (international format)** and **first/last name**. Alternatives:
   `djysmn.com`, `djysmusic.com` (same price), or the free subdomain `djys.makeithappenentllc.com`
   (needs a CNAME `cname.vercel-dns.com` in Google Cloud DNS). Reply with "approved" plus those
   details and the DNS/domain cutover takes a few minutes.
4. **Google Search Console ownership.** Who should hold access to Search Console for the domain?
5. **Reviews.** There is no review/rating structured data today. If the site later displays
   verified reviews, we can add it then — nothing to decide now.

## 6. What is still open (please don't promise these yet)

- **Mobile speed target (Lighthouse Performance 90+) is NOT met.** On the branch, Lighthouse 12
  mobile scored **59–83** across the 10 public routes tested (up from 43–64). Accessibility 100,
  SEO 100 and Best Practices 100 (Best Practices 100 on Vercel; 96 in a local run without a
  database) are met on every tested route. The remaining gap is the amount of JavaScript/CSS/font
  loaded before the main image renders. A follow-up refactor (splitting the homepage into
  server-rendered sections, splitting CSS per bundle, trimming the shared UI kit) is tracked
  separately, with QA sign-off on the final numbers. **Do not tell partners or venues that the
  site scores 90+ on mobile yet.**
- **Automated inquiry email is still not configured** (carried over from the previous pass):
  inquiries save to Neon and appear in the admin, but the notification to
  `opps@makeithappenentllc.com` needs either `RESEND_API_KEY` + `RESEND_FROM_EMAIL` or the SMTP
  credentials in Vercel Production.
- **This pass is not live until PR #64 and #67 merge and deploy** (see status at the top).

## Where the detail lives

- `docs/SEO-ANALYTICS-PERFORMANCE.md` — what changed under the hood, structured data, Lighthouse
  commands, budget and current scores.
- `docs/LAUNCH_CHECKLIST.md` — the step-by-step launch gates, including analytics and SEO.
- `docs/INTEGRATIONS.md` — analytics endpoints, environment gating and verification commands.
- `docs/SECURITY_AND_PRIVACY.md` — the privacy boundary for tracking.
