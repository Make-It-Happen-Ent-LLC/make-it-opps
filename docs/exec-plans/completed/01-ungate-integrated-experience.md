# ExecPlan 01: Un-Gate the Integrated Cinema & Rooms Experience

This ExecPlan is a living document. Update `Progress`, `Surprises & Discoveries`, and `Decision Log` as each milestone completes in accordance with `.agent/PLANS.md`.

## Purpose / Big Picture
Commit `ee395061a` (`review/djys-integrated`) contains the winning DJ YS + Make It Happen Entertainment public experience: `CinemaHome` on `/`, seven bespoke editorial destination compositions (`/weddings`, `/corporate-events`, `/sports`, `/live`, `/music`, `/about`, `/make-it-happen`), `CompactPublicInquiry` on `/booking`, categorized `Field Notes` (`/blog`), and `RoomsBookingAssist` (`@json-render/react`). Currently, `lib/review-navigation.ts` locks this entire experience behind `VERCEL_ENV === "preview" && VERCEL_GIT_COMMIT_REF === "review/djys-integrated"`, and `lib/rooms-booking.ts` throws `notFound()` whenever `VERCEL_ENV === "production"`. Promoting or renaming the branch right now would silently revert the site to legacy layouts or 404. This plan makes the integrated experience unconditional across local dev, Preview, and Production while preserving preview-only `noindex` protection and draft-article isolation.

## Progress
- [x] (2026-12-20 10:28 UTC) Milestone 1: Un-gate `app/page.tsx`, `app/[...slug]/page.tsx`, and destination components from `review/djys-integrated` and `roomsPreviewEnabled`.
- [x] (2026-12-20 10:30 UTC) Milestone 2: Promote `/preview/rooms/*` and `/api/preview/rooms/decide` to permanent routes with clean legacy redirects and SEO-safe `metadataForPage` robots handling.
- [x] (2026-12-20 10:30 UTC) Milestone 3: Gate unpublished sample `reviewFieldNotes` on `isPrivatePreview()` rather than branch name `review/djys-integrated`.
- [x] (2026-12-20 10:38 UTC) Milestone 4: Retire superseded homepage components (`MIHReferenceHome.tsx`, `NomaJourney.tsx`, `PerformanceJourney.tsx`) and update public UI contract tests.

## Surprises & Discoveries
- `metadataForPage` did not actually apply preview robots as the plan assumed; it now does and is tested. Runtime requests need Clerk keys even though the build does not; local placeholder keys enabled public route smoke tests.
- Sports shares `event-chapters.module.css`; it moved with the destinations. Existing destination tests refer directly to moved paths.

## Decision Log
- **Decision:** Preserve old decision POST requests with a permanent redirect and retain the room selection on assist redirects.
  **Rationale:** Existing links and callers continue to reach the canonical endpoint.
- **Decision:** Retain legacy route modules temporarily while moving their content imports; milestone 2 replaces them with redirects.
  **Rationale:** Keeps the repository typecheckable between milestones.
- **Decision:** Keep unpublished sample articles in `lib/review-field-notes.ts` visible when `isPrivatePreview()` is true (`VERCEL_ENV === "preview"` or `DJYS_PRIVATE_PREVIEW === "true"`), and hidden in Production, rather than tying them to the git branch string `"review/djys-integrated"`.
  **Rationale:** Allows review drafts to work on any Vercel Preview PR while guaranteeing zero sample drafts index or render on live Production.

## Plan of Work

### Milestone 1: Un-Gate Canonical Home & 7 Public Destinations
1. In `app/page.tsx`, render `<CinemaHome />` and `<EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} />` unconditionally (keeping JSON-LD `publicIdentityGraph()`), removing the `isIntegratedReview(...)` branch and `<MIHReferenceHome />` fallback.
2. Relocate the seven destination content modules out of `app/preview/rooms/{corporate,weddings,arena,live,music,about,company}/` into `app/components/destinations/` (moving their co-located CSS modules and subcomponents like `sports-film.tsx`, `live-story.tsx`, and `corporate/delta/*` alongside them).
3. Remove `if (!roomsPreviewEnabled(...)) notFound();` from those seven destination components so they render in development, preview, and production.
4. In `app/[...slug]/page.tsx`:
   - Render the 7 canonical destination components (`corporate-events`, `weddings`, `sports`, `live`, `music`, `about`, `make-it-happen`) unconditionally.
   - Render `<CompactPublicInquiry initialEventType={initialEventType} />` for `booking` unconditionally (preserving `/contact` -> `/booking` permanent redirect).
   - Keep `PublicExperiencePage` for remaining valid `djYsPages` keys (`weddings/planning-process`, `weddings/planners-and-venues`, `live-music`, `press`, `privacy`, `terms`, `accessibility`), passing `cinematicPreview={true}`.
   - In `generateMetadata`, use `metadataForPage(key, page)` without forcing `{ index: false, follow: false }` on production canonical pages (`metadataForPage` and `next.config.ts` already enforce `noindex, nofollow` whenever `isPrivatePreview()` is true).

### Milestone 2: Promote Rooms Reel, Booking Assist & Decision Endpoint
1. Promote `/preview/rooms/assist` (`RoomsBookingAssist`) to `/rooms/assist` (keeping `/preview/rooms/assist` redirecting cleanly to `/rooms/assist`) and promote `app/api/preview/rooms/decide/route.ts` to `app/api/rooms/decide/route.ts` without the `roomsPreviewEnabled` 404 block (keep same-origin, JSON content-type, 256-byte cue streaming, and salted Neon rate-limiting guards; allow optional SubQ when `DJYS_BOOKING_DECISIONS === "true"` and `DJYS_SUBQ_API_KEY` is configured).
2. Turn legacy `/preview/rooms/*` page routes into clean `redirect()` / `permanentRedirect()` shims to their canonical public paths (`/sports`, `/weddings`, `/live`, `/corporate-events`, `/corporate-events#delta`, `/music`, `/about`, `/make-it-happen`, `/rooms/assist`, and `/#experiences`) in all environments so old preview links never 404.
3. Update `lib/review-navigation.ts` and `lib/rooms-booking.ts` (`roomAssistHref`) to reflect canonical URLs without referencing `"review/djys-integrated"` or `roomsPreviewEnabled`.

### Milestone 3: Scope Sample Field Notes to `isPrivatePreview()`
1. In `lib/review-field-notes.ts` and `lib/field-notes-display.ts`, replace `isIntegratedReview(env, branch)` with `isPrivatePreview()` from `lib/public-seo.ts` (allowing explicit overrides in unit tests). Unpublished sample drafts remain `noindex, nofollow` in Preview and never appear when `isPrivatePreview()` is `false`.

### Milestone 4: Retire Dead Homepage Experiments & Align Tests
1. Confirm no active route imports `app/components/MIHReferenceHome.tsx`, `app/components/NomaJourney.tsx`, `app/components/NomaMotion.tsx`, `app/components/PerformanceJourney.tsx`, or `app/components/PerformanceField.tsx`, then `git rm` those unused components (keep any shared components still imported by `PublicExperiencePage` or destinations, such as `AvailabilityForm`, `SiteHeader`, `SiteFooter`, `CinemaMotion`, `DestinationBooking`, `VerticalEditorial`, `IdentityPages`, etc.).
2. Update `next.config.ts` `/explore` redirect destination from `/#rooms` to `/#experiences` (or the matching section anchor on `CinemaHome`).
3. Update `tests/integrated-review-navigation.test.mjs`, `tests/rooms-preview-integration.test.mjs`, `tests/rooms-decision-assist.test.mjs`, `tests/review-field-notes.test.mjs`, and `tests/hosted-review-contract.test.mjs` to assert unconditional canonical rendering and `isPrivatePreview()` draft scoping; remove obsolete `MIHReferenceHome` / `NomaJourney` tests (`tests/reference-home.test.mjs`, `tests/redesign-contract.test.mjs`, `tests/djys-hero-scenes.test.mjs` if unreferenced).

## Validation & Acceptance
- `npm run typecheck` exits `0`.
- `npm run verify:next` plus updated destination/editorial tests (`node --experimental-strip-types --test tests/integrated-review-navigation.test.mjs tests/rooms-decision-assist.test.mjs tests/review-field-notes.test.mjs tests/destination-booking.test.mjs tests/vertical-editorial.test.mjs tests/delta-layer-study.test.mjs tests/live-music-preview.test.mjs`) exit `0`.
- `npm run build` exits `0` with `VERCEL_ENV` and `VERCEL_GIT_COMMIT_REF` unset, and `/` renders `CinemaHome`.

## Validation Results
- `npm run typecheck`: exit 0.
- `npm run verify:next`: exit 0, 85 tests passed and typecheck passed.
- Destination/editorial and SEO tests: exit 0, 41 tests passed (additional route tests: 39 passed).
- `npm run build` with Vercel branch/environment, database, Clerk and provider keys removed: exit 0.
- Local production server with test-only placeholder Clerk keys: `/`, `/sports`, `/rooms/assist` HTTP 200; `/preview/rooms/arena` redirected to `/sports`; home included the experiences anchor. Without Clerk keys these routes returned 500 from Clerk middleware.
