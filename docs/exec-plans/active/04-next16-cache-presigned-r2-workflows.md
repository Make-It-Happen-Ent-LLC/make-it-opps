# ExecPlan 04: Next.js 16 Cache Components, Presigned R2 Transfers & Realtime SSR

This ExecPlan is a living document. Execute **only after** ExecPlans 01, 02, and 03 are merged and green.

## Purpose / Big Picture
Upgrade `dj-ys-official` from dynamic-per-request SSR and 15 MB buffered file uploads to Next.js 16.4+ `cacheComponents: true` (`'use cache'` + `revalidateTag('site-content')`), presigned Cloudflare R2 uploads/downloads (`@aws-sdk/s3-request-presigner`), and zero-waterfall SSR `initialData` on `/admin/realtime`.

## Progress
- [ ] Milestone 1: Enable `cacheComponents: true` for public editorial & homepage reads with instant `revalidateTag('site-content')` on owner publish/unpublish.
- [ ] Milestone 2: Add `@aws-sdk/s3-request-presigner` for short-lived, MIME-locked presigned R2 `PUT`/`GET` transfers while preserving strict role & visibility checks.
- [ ] Milestone 3: Pass SSR `initialData` and sealed live query directly from `app/admin/realtime/page.tsx` to `LiveInquiries.tsx`.

## Surprises & Discoveries
- *(Record findings during implementation.)*

## Decision Log
- **Decision:** Keep presigned R2 `GET` URLs capped at `<= 120` seconds expiry with `ResponseContentDisposition` and never cache presigned responses (`cache-control: private, no-store`).

## Plan of Work
1. **Cache Components:** Wrap `publishedHome()` and `publishedBlogs()` in `'use cache'` with `cacheTag('site-content')` (returning safe defaults when `DATABASE_URL` is unset at build time), call `revalidateTag('site-content')` inside `applySiteEdit` on `publish`/`unpublish`, and wrap request-bound auth UI in `<Suspense>`.
2. **Presigned R2:** Install `@aws-sdk/s3-request-presigner`; add server-authorized presign endpoints that verify `portal.manage` / `staff.manage` before issuing short-lived `PutObjectCommand` URLs and commit metadata + `audit_events` on completion.
3. **Realtime SSR:** Seal `sealAdminInquiriesQuery()` and fetch initial 50 `leads` rows inside `app/admin/realtime/page.tsx`, passing `initialData` into `useLiveQuery` so `/admin/realtime` renders with zero post-mount skeleton flash.

## Validation & Acceptance
- `node scripts/verify-pristine.mjs`, `npm run verify`, `npm run verify:eve`, and `npm run build` all exit `0`.
