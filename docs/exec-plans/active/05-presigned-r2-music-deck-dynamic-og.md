# ExecPlan 05: Presigned R2 Vault, Interactive Mix Deck, View Transitions & Dynamic OG Cards

This ExecPlan is a living document. Update `Progress`, `Surprises & Discoveries`, and `Decision Log` on disk after each milestone per `.agent/PLANS.md`.

## Purpose / Big Picture
Remove the 15 MB serverless upload ceiling on Cloudflare R2 while elevating the sensory polish of the public site:
1. **Presigned R2 Direct Transfers (`@aws-sdk/s3-request-presigner`):** Allow authorized staff/owners to upload 100+ MB DJ mixes, 4K reels, riders, and press kits directly to private R2 (`*.r2.cloudflarestorage.com`) and issue short-lived (`120s`), role-checked download/stream URLs without buffering bytes through Node serverless memory.
2. **Chaptered Audio Mix Deck on `/music`:** Upgrade the `/music` listening experience into an interactive, accessible DJ set player with chapter cue jumps (Arena Warmup, Reception Peak, Corporate Walk-On, Late-Night Open Format), keyboard transport (`Space`, `ArrowLeft`/`ArrowRight`), sculpted waveform progress bar, and zero-autoplay respect for `Save-Data`.
3. **Dynamic Editorial OpenGraph Cards (`next/og`) & View Transitions:** Generate bespoke 1200×630 social share cards for every public destination and `Field Notes` article using the local `Barlow Condensed` and `Instrument Serif` fonts, plus subtle route View Transitions respecting `prefers-reduced-motion`.

## Progress
- [ ] Milestone 1: Install `@aws-sdk/s3-request-presigner` and add server-authorized presigned R2 `PUT` / `GET` workflows with orphan protection and role/finance enforcement.
- [ ] Milestone 2: Upgrade `/music` with a chaptered, keyboard-accessible Mix Deck component and live cue notes.
- [ ] Milestone 3: Add `next/og` dynamic OpenGraph image routes (`app/opengraph-image.tsx` and `app/blog/[slug]/opengraph-image.tsx`) and progressive View Transitions.

## Surprises & Discoveries
- *(Record R2 CORS requirements, presigner header signing details, or font buffer loading notes.)*

## Decision Log
- **Decision:** Keep existing `/api/files/upload` and `/api/files/download` working for `<= 15 MB` direct form uploads/streams so all existing tests pass unchanged, and add `/api/files/presign` (up to `250 MB` for authorized `portal.manage` / `staff.manage` roles) + progressive enhancement in `DocumentUploader.tsx`.
  **Rationale:** Preserves 100% backward compatibility and zero-CORS fallback when local/preview R2 bucket CORS hasn't been configured yet.

## Plan of Work

### Milestone 1: Presigned Cloudflare R2 Upload & Download Pipeline
1. Install `@aws-sdk/s3-request-presigner` (`npm install @aws-sdk/s3-request-presigner`).
2. In `lib/neon-storage.ts`, add `presignNeonPutObject({ key, contentType, contentLength, expiresInSeconds = 120 })` and `presignNeonGetObject({ key, downloadFilename, expiresInSeconds = 120 })` using `getSignedUrl` against the existing `S3Client` (`forcePathStyle: true`). Cap `expiresInSeconds` strictly to `<= 120`.
3. Create `POST /api/files/presign` (`cache-control: private, no-store`):
   - Step `"init"`: Requires `requireAdminApi()`, `portal.manage` capability, same-origin check, allowlisted MIME type, and `1 <= size <= 250 * 1024 * 1024`. Returns `{ uploadUrl, objectKey, expiresIn: 120 }`.
   - Step `"complete"`: Verifies the object exists in R2 via `HeadObjectCommand` (confirming actual uploaded size and `ContentType` match), then runs a Neon transaction inserting `documents` + `audit_events` (`action: "document.presigned_uploaded"`). If validation or DB commit fails, deletes `objectKey` from R2 immediately.
4. Upgrade `DocumentUploader.tsx` to use presigned upload automatically for files `> 10 MB` with a real byte-progress bar (`XMLHttpRequest` upload progress) and seamless fallback to `/api/files/upload` if bucket CORS blocks direct `PUT`.
5. Document the exact 10-line Cloudflare R2 CORS JSON policy (`AllowedOrigins`, `AllowedMethods: ["PUT", "GET", "HEAD"]`, `AllowedHeaders: ["content-type", "content-length"]`) in `docs/R2-STORAGE.md`.

### Milestone 2: Interactive Chaptered Mix Deck on `/music`
1. Build `app/components/MixDeck.tsx` + `MixDeck.module.css` for the `/music` destination:
   - Displays track/mix metadata, total duration, play/pause toggle, mute toggle, current timecode in tabular monospace (`MIH DM Mono`), and a clickable/keyboard-scrubbable (`role="slider"`) 64-bar sculpted waveform visualization.
   - Includes timestamped **Room Chapters** (e.g., `00:00 Warmup & Arrival`, `04:30 First Dance -> Open Floor Transition`, `11:15 Arena High-Energy Cut`, `18:40 Late-Night Club Stretch`) that seek `<audio>` cleanly when clicked and highlight the active chapter as Jordan's mix plays.
   - Never auto-plays; fires `trackConversion('media_played')` (or analytics event) once per intentional user play.

### Milestone 3: Dynamic Editorial OpenGraph Cards & View Transitions
1. Add `app/blog/[slug]/opengraph-image.tsx` (and route-aware OG helper) using `ImageResponse` from `next/og`, loading local font bytes from `public/fonts/` to render DJ YS + Make It Happen Entertainment's cream/ink/muted-gold editorial masthead, edition label (`Weddings`, `Corporate`, `Sports`, `Live`), and article headline.
2. Enable progressive View Transitions for smooth cross-destination navigation, wrapped in `@media (prefers-reduced-motion: no-preference)` so reduced-motion visitors experience instant cuts.

## Validation & Acceptance
- Add `tests/neon-presigned-files.test.mjs` testing `init` / `complete` authorization, size/MIME limits, `HeadObject` mismatch cleanup, `<= 120s` TTL enforcement, and `planner` financial-document denial.
- `npm run verify`, `npm run verify:eve`, and `npm run build` exit `0`.
