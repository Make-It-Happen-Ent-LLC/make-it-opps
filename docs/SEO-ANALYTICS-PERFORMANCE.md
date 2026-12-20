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

Canonical data contract — full event catalogue, payload rules, `POST /api/analytics` status contract
(`201`/`202`/`400`/`403`/`413`/`415`/`429`, `no-store`), `audit_events` schema (incl. `created_at` as UTC
text), privacy boundary, validated sample SQL and the proposed 180-day retention:
[`docs/ANALYTICS-EVENTS.md`](ANALYTICS-EVENTS.md).

**How to verify**

- Endpoint: `curl -s -X POST -H 'content-type: application/json' -d '{"name":"page_view","path":"/","room":""}' $SITE/api/analytics` → `201 {"ok":true}`.
- Rows: query `audit_events` on the target environment's Neon branch; expect one `page_view` per
  visited public path plus `booking_started` / `booking_completed` for a real form submission.
  `created_at` is UTC text (`YYYY-MM-DD HH24:MI:SS`), so compare with `to_char`, not
  `now() - interval` (which fails with `operator does not exist: text >= timestamp with time zone`):

  ```sql
  SELECT action, count(*) AS events
  FROM audit_events
  WHERE entity_type = 'conversion'
    AND created_at >= to_char((now() AT TIME ZONE 'UTC') - interval '1 hour', 'YYYY-MM-DD HH24:MI:SS')
  GROUP BY action
  ORDER BY events DESC;
  ```
- Vercel dashboard: Project → Analytics → Visitors/Page Views, or custom events (`booking_completed`) after a production visit. Web Analytics is a dashboard toggle on the Vercel project, not an env var; the client component renders only when `process.env.VERCEL` is set.
- Owner-facing guide: `docs/DJYS-OWNER-HANDOFF.md` (traffic, funnel SQL, privacy boundary, custom-domain cutover).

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

Run against a production build (`npm run build`, then `npx next start`) with the standard Lighthouse 12 mobile preset
(4× CPU slowdown, simulated slow 4G). Lighthouse is not a package dependency — install it on demand (once):

```bash
npm install --no-save lighthouse@12
CHROME_PATH="C:/Program Files/Google/Chrome/Application/chrome.exe" \
  node node_modules/lighthouse/cli/index.js http://127.0.0.1:PORT/ \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu" \
  --only-categories=performance,accessibility,best-practices,seo --output=json --output-path=home-mobile.json
```

Repeat for each public route (`/`, `/weddings`, `/weddings/planning-process`, `/weddings/planners-and-venues`,
`/corporate-events`, `/sports`, `/live`, `/live-music`, `/music`, `/about`, `/make-it-happen`, `/press`,
`/private-events`, `/booking`, `/privacy`, `/terms`, `/accessibility`) and add `--preset=desktop` for the desktop budget.

### Budget and current status

| Category | Budget | This pass, Lighthouse 12 mobile |
| --- | --- | --- |
| Performance | ≥ 90 | **59–83 — not met** (up from 43–64) |
| Accessibility | ≥ 90 | 100 on every tested public route |
| Best Practices | ≥ 90 | 100 on Vercel; 96 locally (no database, so the best-effort `/api/analytics` POST answers 503) |
| SEO | ≥ 90 | 100 on every tested public route |

A desktop run of `/` was recorded alongside the mobile sweep.
The performance budget is closed only by QA sign-off on the follow-up performance refactor — not by this pass.
Accessibility (100) and SEO (100) meet the 90+ bar on every public route; the remaining mobile gap
(LCP simulated render delay from initial JS/CSS/font payload) is tracked as a follow-up card
because closing it requires splitting the single client `MIHReferenceHome` into server sections, per-route
CSS splitting, and trimming the shared UI SDK chunks — a larger refactor than this pass.

### Residual follow-up (not done here)

1. Split `app/components/MIHReferenceHome.tsx` into server-rendered editorial sections plus small client
   islands (hero, ticker, reviews, form) to cut hydration and chunk size.
2. Split the 31 global CSS imports into public/admin/auth bundles (≈104 KB gzip served to every route today).
3. Replace `@ui-sdk/react/button` on public pages or lazy-mount `BookingDecisionAssist` (≈80 KB raw UI SDK).
4. Re-run Lighthouse after the above and push Performance ≥ 90 on mobile.
