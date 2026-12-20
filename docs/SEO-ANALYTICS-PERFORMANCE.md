# DJ YS — SEO, Analytics and Performance

This pass makes the public site indexable with rich structured data, measured with
cookieless analytics, and faster on mobile. It builds on PR #64 (pages + booking flow).

## 1. Per-page metadata, social cards, sitemap and robots

| Surface | Where | Notes |
| --- | --- | --- |
| Title, description, canonical, Open Graph, Twitter card | `lib/public-seo.ts` → `metadataForPage()`, used by `app/[...slug]/page.tsx` and `app/page.tsx` | One entry per public route (`canonicalPublicPaths`); `contact` canonicalises to `/booking`, `media` to `/music`. Every public page emits `summary_large_image`, a 1200×630 `og-*.jpg`, and a self-referencing canonical. |
| Root defaults | `app/layout.tsx` | `metadataBase` = `PUBLIC_SITE_URL`, default title template, icons, manifest, viewport/theme colour. |
| `/blog`, `/blog/[slug]` | `app/blog/page.tsx`, `app/blog/[slug]/page.tsx` | Per-post title/description/canonical; noindex in preview. |
| Private/transactional pages | `/thank-you`, `/admin/*`, `/portal`, `/proposal/*`, `/account`, `/sign-in`, `/sign-up`, `/unauthorized` | `robots: { index: false, follow: false }`; excluded from sitemap and robots. |
| `sitemap.xml` | `app/sitemap.ts` | Built from `canonicalPublicPaths` plus published Field Notes posts; preview deployments return an empty sitemap. |
| `robots.txt` | `app/robots.ts` | Allows `/`, disallows `/admin`, `/portal`, `/api`, `/mcp`, `/proposal`, auth callbacks; points at `${PUBLIC_SITE_URL}/sitemap.xml`; preview returns `Disallow: /`. |
| Preview safety | `next.config.ts` + `isPrivatePreview()` | `VERCEL_ENV=preview` or `DJYS_PRIVATE_PREVIEW=true` adds `X-Robots-Tag: noindex, nofollow` and disables sitemap entries. |

## 2. Structured data

Emitted as one JSON-LD block on `/` and every indexable route (escaped by `serializeJsonLd`):

```json
{
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Person", "@id": "…/#dj-ys", "name": "Jordan Townsend", "alternateName": "DJ YS",
      "jobTitle": "Professional DJ and emcee", "worksFor": { "@id": "…/#make-it-happen" },
      "areaServed": ["Minneapolis", "Saint Paul", "Twin Cities metropolitan area, Minnesota", "Minnesota"],
      "sameAs": ["Instagram", "TikTok", "YouTube", "Facebook"], "knowsAbout": ["…"] },
    { "@type": ["EntertainmentBusiness", "LocalBusiness"], "@id": "…/#make-it-happen",
      "name": "Make It Happen Entertainment", "employee": { "@id": "…/#dj-ys" },
      "areaServed": ["…"], "sameAs": ["…"],
      "contactPoint": [{ "@type": "ContactPoint", "contactType": "Booking and event inquiries",
                         "url": "…/booking", "areaServed": "US-MN", "availableLanguage": "English" }] },
    { "@type": "WebSite", "@id": "…/#website", "url": "…/", "publisher": { "@id": "…/#make-it-happen" } }
  ]
}
```

`EntertainmentBusiness` is a schema.org subtype of `LocalBusiness`; both types are listed
explicitly so validators and consumers see the local-business classification. Service routes
(`/weddings`, `/corporate-events`, `/sports`, `/live`, `/private-events`) add a `Service` node
whose `provider`, `areaServed` and `url` reuse the same identifiers.

**Deliberately absent (owner-confirmation gated):** street address (`PostalAddress`), telephone
number, public email, `priceRange` and `aggregateRating`. The content spec keeps the site
form-first (owner checklist F3 / B-7); none of those values are published anywhere else, so
inventing them in schema would be a fabricated claim. To add them later, extend
`publicIdentityGraph()` in `lib/public-seo.ts` and the assertion in `tests/seo.test.mjs`.

Validation: `tests/seo.test.mjs` pins ids, types, service area, `sameAs` and contact URL, and
asserts none of the unverifiable fields appear. Rendered JSON-LD is inspected on the built site
(`curl -s $SITE/ | grep application/ld+json` and a JSON-LD parser check).

## 3. Analytics

Two cookieless layers, same event names:

1. **First-party conversion log (source of truth for bookings).** `app/components/ConversionEvents.tsx`
   posts `{ name, path, room }` to `POST /api/analytics`, which rate-limits by IP and inserts a row in
   Neon `audit_events` (`action = page_view | booking_started | booking_completed | cta_clicked | media_played`,
   `entity_type = 'conversion'`). No cookies, no user ids. `page_view` now fires on every App Router
   pathname change (previously only on full page load); `booking_started` fires on the first form
   interaction, `booking_completed` on a successful inquiry response, `cta_clicked` on booking CTAs,
   `media_played` on play.
2. **Vercel Web Analytics (dashboard pageviews + custom events).** `@vercel/analytics` is rendered
   in `app/layout.tsx` only when `process.env.VERCEL` is set, and `trackConversion()` mirrors every
   event to `track(name, { path, room? })`. Web Analytics is enabled on Vercel project
   `dj-ys-official` (`webAnalytics.enabledAt` set). It is cookieless and sets no cross-site identifiers.

Privacy page copy (`lib/djys-pages.ts` → `/privacy` "Site interactions and external media") now
discloses both layers.

**Endpoint contract — `POST /api/analytics`** (`lib/analytics-endpoint.ts`, wired in
`app/api/analytics/route.ts`, validation in `lib/analytics-events.ts`):

| Status | Body | Meaning |
| --- | --- | --- |
| 201 | `{"ok":true}` | Event validated, rate-limit passed, row inserted into `audit_events`. |
| 202 | `{"ok":false,"recorded":false}` | Accepted but **not** recorded: Neon/D1 storage or the rate limiter was unavailable/unconfigured. Telemetry is best-effort, so the route never returns a 5xx and never produces a browser console error; the server logs `[analytics] storage unavailable for <event>` (or `rate limiter unavailable`) and `recorded:false` keeps the response honest. This replaces the earlier `503 {"error":"Event not recorded"}` (which caused the local Lighthouse Best Practices 96). |
| 400 | `{"error":"Invalid event"}` | Zod schema failure, restricted path, or malformed/empty JSON. |
| 403 | `{"error":"Cross-origin requests are not allowed"}` | Browser `Origin` header does not match the request origin (or `PUBLIC_SITE_URL`). |
| 413 | `{"error":"Event payload too large"}` | Body exceeds `ANALYTICS_MAX_BODY_BYTES` (512). |
| 415 | `{"error":"Expected application/json"}` | Missing or non-JSON `content-type`. |
| 429 | `{"error":"Too many requests…"}` + `retry-after` | Over 100 events / 10 min per salted IP+UA fingerprint; event not persisted. |

All responses send `cache-control: no-store` and no `Access-Control-Allow-Origin` header. Event names
are `page_view | booking_started | booking_completed | cta_clicked | media_played`; `room` is optional
and limited to `arena | wedding | corporate | live | private | ""`. `path` must match
`^/(?!/)[a-zA-Z0-9/_-]*$` (max 200 chars) and pass the shared public-path guard
`lib/analytics-paths.ts` used by both `ConversionEvents.tsx` and the server: `admin`, `portal`,
`proposal`, `api`, `account`, `eve`, auth and callback prefixes return 400 before rate limiting or
storage.

**CORS / CSRF / size / PII posture.** Same-origin only. A cross-origin browser `fetch` with
`content-type: application/json` triggers a preflight that fails because no CORS headers are sent;
`text/plain`/form "simple" cross-origin POSTs are rejected 415; an `Origin` header that is not the
request origin (or `PUBLIC_SITE_URL`) is rejected 403. Non-browser callers without an `Origin` header
(curl, smoke checks) are allowed and still rate-limited. The body is streamed through a 512-byte cap
before JSON parsing. PII: `data_json` is built only by `analyticsDataJson()` →
`{"room": <enum|null>}`; `name` goes to `action`, the pathname (query strings fail the regex) to
`entity_id`, `actor_email` is the literal `'anonymous'`, and unknown request fields are stripped by
Zod. No IP, user agent, cookie, email, phone or header value is persisted; the rate limiter stores
only a salted SHA-256 fingerprint.

**Retention (proposed, not executed by this change).** Anonymous conversion rows are operational
telemetry, not business records; propose deleting rows older than 180 days, in batches to avoid long
locks on Neon:

```sql
-- Neon Postgres: delete up to 10,000 expired conversion rows per batch; repeat until 0 rows.
WITH expired AS (
  SELECT ctid
  FROM audit_events
  WHERE entity_type = 'conversion'
    AND actor_email = 'anonymous'
    AND created_at < now() - interval '180 days'
  LIMIT 10000
)
DELETE FROM audit_events AS a
USING expired AS e
WHERE a.ctid = e.ctid;

-- D1 (SQLite) equivalent, where the D1 fallback is still in use:
DELETE FROM audit_events
WHERE entity_type = 'conversion'
  AND actor_email = 'anonymous'
  AND created_at < datetime('now', '-180 days');
```

Existing indexes `audit_created_idx (created_at)` and `audit_entity_idx (entity_type, entity_id)`
cover the predicate. Schedule via a Neon scheduled query or a devops job. Keep the predicate
`entity_type = 'conversion' AND actor_email = 'anonymous'` so real audit history for staff, portal
and webhook actions is never touched. The 180-day period is a proposal for the owner/`docs` to
confirm (`docs/SECURITY_AND_PRIVACY.md` still lists the retention schedule as an open launch
decision).

**How to verify**

- Endpoint (stored): `curl -s -X POST -H 'content-type: application/json' -d '{"name":"page_view","path":"/","room":""}' $SITE/api/analytics` → `201 {"ok":true}`.
- Endpoint (local / no DB): the same request → `202 {"ok":false,"recorded":false}` (no browser console error).
- Contract tests: `node --experimental-strip-types --test tests/analytics-events.test.mjs` (wired into `npm run verify`).
- Rows: query `audit_events` where `entity_type = 'conversion'` and `created_at >= now() - interval '1 hour'` on the target environment's Neon branch; expect one `page_view` per visited public path plus `booking_started` / `booking_completed` for a real form submission.
- Vercel dashboard: Project → Analytics → Visitors/Page Views, or custom events (`booking_completed`) after a production visit.

## 4. Performance and accessibility changes

- **Images:** new WebP derivatives for the heavy originals (originals kept in `public/media/` for provenance):
  `reference/dj-ys-arena.jpg` 1.28 MB → `.webp` 120 KB, `reference/turntables.jpg` 1.42 MB → 124 KB,
  `reference/arena-booth.jpg` 1.50 MB → 147 KB, `arena-hero-poster.jpg` 141 KB → 64 KB,
  `dj-ys-event-01/02.jpg` → 53/61 KB, `dj-ys-portrait.jpeg` 205 KB → 24 KB, `dj-ys-wild-on-ice.jpeg` 390 KB → 126 KB,
  `dj-ys-live-smile.jpeg` 195 KB → 61 KB, `make-it-happen-hero.jpg` 239 KB → 53 KB,
  `mih-demo-logo.png` 147 KB → 14 KB (512px), `djys-monogram-front.png` 855 KB → 24 KB (640px),
  `djys-flx10-poster.png` 1.53 MB → 65 KB, `djys-monogram-studio.png` 1.47 MB → 10 KB,
  `arena-cinematic.png`/`wedding-cinematic.png` → 59/38 KB, `redbull-vehicle-original.jpeg` 327 KB → 139 KB,
  `wedding-loft-first-dance-poster.jpg` 152 KB → 79 KB, plus reduced `arena-jersey-proof.webp` (149 → 44 KB),
  `website-select-first-dance-poster.webp` (98 → 39 KB), `first-dance-brick-1280.webp` (82 → 59 KB),
  `arena-jersey-phones-proof.webp` (115 → 45 KB). All `<Image>` elements keep explicit width/height or fill + aspect container;
  below-fold media stays lazy.
- **Hero preload + fonts:** home preloads `/media/arena-hero-poster.webp` (`fetchpriority=high`) and the two
  above-the-fold self-hosted fonts (`anton-latin.woff2`, `instrument-sans-latin.woff2`); hero images use
  Next 16 `preload`/`fetchPriority` instead of the deprecated `priority` prop. Fonts remain self-hosted woff2
  (`app/fonts.css`, `app/mih-reference.css`, `app/demo-type-entrance.css`) — no third-party font hosts.
- **JavaScript:** `ClerkProvider` moved out of the root layout into the three auth pages, so Clerk's browser
  bundle no longer loads on public pages; `EveLauncher` is a tiny shell that dynamically imports
  `EveLauncherImpl`/`EveChatPanel` only when rendered (Eve disabled by default); the Eve chat runtime/zod
  chunk (≈526 KB raw) is no longer part of any public page; `BookingDecisionAssist` imports the new
  zod-free `lib/booking-kinds.ts` instead of the server validation module.
- **Rendering:** `content-visibility: auto` on offscreen homepage/proof sections (hero excluded; sticky
  sections excluded), reveal animation is transform-only (no mid-animation low-contrast text), and
  `.px-final p` / wedding gold labels / dark `.px-final` copy were darkened to meet WCAG AA contrast.
- **Headings:** guided `/booking` steps now use `<h2>` under the page `<h1>` (homepage keeps `<h3>` under its `<h2>`).

## 5. Lighthouse

Run against a production build (`npx next start`) with the standard Lighthouse 12 mobile preset
(4× CPU slowdown, simulated slow 4G):

```bash
CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" \
  node node_modules/lighthouse/cli/index.js http://127.0.0.1:PORT/ \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu" \
  --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=home-mobile.json
```

Results for this pass are recorded in the kanban task `t_40e4d9b4` handoff (scores table for `/`, `/weddings`,
`/corporate-events`, `/sports`, `/booking`, `/music`, `/about`, `/press`, `/private-events`, `/live`; desktop run
on `/`). Accessibility (100) and SEO (100) meet the 90+ bar on every public route; Best Practices was 100 on
Vercel deployments and 96 locally in that run because the local build had no database (the
best-effort `/api/analytics` POST answered 503). The endpoint now answers
`202 {"ok":false,"recorded":false}` when storage is unavailable (see §3), so local builds no longer
log an analytics console error; re-measure before quoting a new local score. Performance improved from 43–64 to the range recorded in the handoff; the remaining
mobile gap (LCP simulated render delay from initial JS/CSS/font payload) is tracked as a follow-up card
because closing it requires splitting the single client `MIHReferenceHome` into server sections, per-route
CSS splitting, and trimming the shared UI SDK chunks — a larger refactor than this pass.

### Residual follow-up (not done here)

1. Split `app/components/MIHReferenceHome.tsx` into server-rendered editorial sections plus small client
   islands (hero, ticker, reviews, form) to cut hydration and chunk size.
2. Split the 31 global CSS imports into public/admin/auth bundles (≈104 KB gzip served to every route today).
3. Replace `@ui-sdk/react/button` on public pages or lazy-mount `BookingDecisionAssist` (≈80 KB raw UI SDK).
4. Re-run Lighthouse after the above and push Performance ≥ 90 on mobile.
