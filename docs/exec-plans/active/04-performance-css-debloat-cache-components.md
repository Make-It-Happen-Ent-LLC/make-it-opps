# ExecPlan 04: Performance, Route-Scoped CSS De-Bloat, Image Optimization & Cache Components

This ExecPlan is a living document. Execute **after** Track A (`01`–`03`) is green on `v2-trunk`. Update `Progress`, `Surprises & Discoveries`, and `Decision Log` on disk after each milestone per `.agent/PLANS.md`.

## Purpose / Big Picture
Make the public `CinemaHome` and 7 editorial destinations load instantaneously on mobile and desktop while wiring `/admin/site-editor` live into `CinemaHome`:
1. **Eliminate the 31-file (~500 KB) global CSS bottleneck in `app/layout.tsx`:** Currently `app/layout.tsx` loads `admin-v2.css`, `auth-brand.css`, `noma.css`, `duo-home.css`, `home-v4.css`, `mih-reference.css`, and 25 other stylesheets on every page—even though `CinemaHome`, the 7 destinations, `Field Notes`, and `LeadFinder` already use CSS Modules (`*.module.css`).
2. **Re-enable Next.js Image Optimization:** `next.config.ts` still sets `images: { unoptimized: true }` from the retired Cloudflare Worker era, forcing mobile visitors to download multi-megabyte raw JPEGs (`ceremony.jpg`, `red-bull-full.jpg`, `01-mic-master.jpeg`).
3. **Adopt Next.js 16 Cache Components (`cacheComponents: true` + `'use cache'`):** Replace per-request `force-dynamic` Neon queries on `/`, `/blog`, `/blog/[slug]`, and `/sitemap.xml` with static-shell Partial Prerendering and instant `<300ms` tag invalidation (`revalidateTag('site-content')`) when the owner publishes or unpublishes in `/admin/site-editor`.

## Progress
- [ ] Milestone 1: Split CSS imports by Next.js App Router route groups (`(public)`, `(workspace)`, `(auth)`) and delete orphaned stylesheets from retired homepages.
- [ ] Milestone 2: Enable native Next.js Image Optimization (`AVIF` / `WebP`) and convert heavy raw `<img>` hero/montage plates in `CinemaHome` and destinations to responsive `<Image>` with exact `sizes` and focal `objectPosition`.
- [ ] Milestone 3: Wire `CinemaHome` to live `/admin/site-editor` `publishedHome()` copy overrides and a curated *Field Notes* editorial strip (`publishedBlogs()`).
- [ ] Milestone 4: Enable Next.js 16 `cacheComponents: true`, wrap public CMS readers in `'use cache'` + `cacheTag('site-content')`, trigger `revalidateTag('site-content')` on publish/unpublish, and wrap request-bound auth UI in `<Suspense>`.

## Surprises & Discoveries
- *(Record any selector dependencies discovered while isolating `admin-v2.css` and removing retired homepage CSS.)*

## Decision Log
- **Decision:** Use non-URL-affecting App Router route groups (`app/(public)/`, `app/(workspace)/`, `app/(auth)/`) so `admin-v2.css` loads only on `/admin/*` and `/portal/*`, `auth-brand.css` loads only on `/sign-in` / `/sign-up`, and root `app/layout.tsx` keeps only `fonts.css`, `globals.css`, `design-tokens.css`, `public-header.css`, and `eve-launcher.css`.
  **Rationale:** Cuts public CSS payload by >70% and prevents legacy `.public-site` / `.admin-*` cascade collisions without changing any public or protected URL.

## Plan of Work

### Milestone 1: Route-Scoped CSS Isolation & Orphan Stylesheet Pruning
1. Audit every `.css` import in `app/layout.tsx` against actual class names referenced in remaining `.tsx` files (`git grep`).
2. Delete stylesheets whose selectors belong exclusively to deleted homepage experiments (`noma.css`, `duo-home.css`, `home-v4.css`, `mih-reference.css`, `mih-services-reviews.css`, `flagship.css`, `flagship-upgrade.css`, `marquee-wedding-refinement.css`) **only after** verifying zero active component or test references any class inside them.
3. Move `admin-v2.css` and `operations.css` (if active) into a shared workspace layout covering `/admin/*`, `/portal/*`, and `/account`, and move `auth-brand.css` into an auth layout covering `/sign-in`, `/sign-up`, and `/sign-out`. Keep `public-header.css`, `fonts.css`, `globals.css`, `design-tokens.css`, and `eve-launcher.css` in root/public scope, and scope legacy `PublicExperiencePage` styles (`public-v2.css`, `restored.css`, `polish.css`, `impeccable.css`, `editorial.css`, `event-world.css`, `published-credentials.css`, `official-videos.css`, `refinement.css`, `launch-fixes.css`, `wedding-northlight.css`) strictly to the fallback `app/[...slug]` wrapper so `CinemaHome` and the 7 CSS-Module destinations stay ultra-light.

### Milestone 2: Native Next.js Image Optimization (`AVIF` / `WebP`)
1. In `next.config.ts`, replace `images: { unoptimized: true }` with:
   ```ts
   images: {
     formats: ["image/avif", "image/webp"],
     deviceSizes: [390, 640, 768, 1080, 1280, 1600, 2048],
   }
   ```
   (Keep `unoptimized` prop **only** on authenticated `/api/admin/assets/*` `<Image>` previews in `AdminCommandCenter.tsx`, because private API streams must bypass the public `/_next/image` cache!)
2. In `CinemaHome.tsx` and the 7 destination components (`app/components/destinations/*`), replace raw multi-MB `<img>` tags with `next/image` `<Image>` preserving exact intrinsic `width`/`height` or `fill`, explicit `sizes="100vw"` (or column widths), `style={{ objectPosition: ... }}`, `data-montage-still=""` for GSAP `ScrollTrigger` parity, and `priority` on above-the-fold hero frames.

### Milestone 3: Live Editorial Wiring on `CinemaHome`
1. Extend `CinemaHome` props to accept optional `editorialCopy?: { tagline: string; intro: string } | null` and `recentNotes?: readonly PublicEditorialPost[]`.
2. When the owner publishes custom homepage copy in `/admin/site-editor` (`tagline` / `intro`), render it cleanly in `CinemaHome`'s opening lead (falling back to `"Every night has a pulse."` when unpublished).
3. When published (or preview-draft) `Field Notes` exist, render a quiet, high-craft editorial index strip above the homepage booking section linking the latest 3 notes and `/blog`.

### Milestone 4: Next.js 16 Cache Components & Instant Tag Revalidation
1. Enable `cacheComponents: true` in `next.config.ts`.
2. Remove `export const dynamic = 'force-dynamic'` from `app/page.tsx`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, `app/[...slug]/page.tsx`, and `app/sitemap.ts`.
3. In `lib/neon-site-editor.ts`, wrap read helpers (`publishedHome`, `publishedBlogs`, `publishedBlog`) with `'use cache'`, `cacheLife('hours')`, and `cacheTag('site-content')`. Ensure they gracefully return empty/default values when `DATABASE_URL` is unset so CI builds with zero secrets succeed.
4. In `app/api/admin/site-content/route.ts` (or `applySiteEdit`), call `revalidateTag('site-content')` whenever `action === 'publish'` or `action === 'unpublish'` succeeds (never on draft `save`).
5. Verify all Clerk `auth()` / `currentUser()` / `cookies()` / `headers()` calls on protected pages (`/admin/*`, `/portal`, `/account`) are wrapped in `<Suspense>` or route-scoped dynamic boundaries so `next build` passes with `cacheComponents: true`.

## Validation & Acceptance
- `npm run verify` and `npm run build` succeed with zero secrets in env (`DATABASE_URL="" NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="" CLERK_SECRET_KEY="" npm run build`).
- Add `tests/cache-and-css-isolation.test.mjs` verifying `next.config.ts` enables `cacheComponents: true` and `image/avif`, `AdminCommandCenter` private vault `<Image>` retains `unoptimized`, `site-content` revalidates `'site-content'` only on `publish`/`unpublish`, and `app/layout.tsx` imports `<= 6` core stylesheets.
