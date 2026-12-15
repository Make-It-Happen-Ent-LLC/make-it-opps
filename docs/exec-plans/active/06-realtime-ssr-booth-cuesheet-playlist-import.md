# ExecPlan 06: Realtime Multi-Surface Sync, DJ Booth Cue Sheet & Batch Playlist Importer

This ExecPlan is a living document. Update `Progress`, `Surprises & Discoveries`, and `Decision Log` on disk after each milestone per `.agent/PLANS.md`.

## Purpose / Big Picture
Turn the private workspace and client planning portal into a real-time, event-day powerhouse that wedding planners, corporate show callers, couples, and Jordan actually love using in the middle of a live venue:
1. **Zero-Waterfall SSR Neon Realtime + Multi-Surface Subscriptions:** Eliminate the post-mount fetch skeleton on `/admin/realtime` by sealing and reading initial rows in the Server Component, and add live `@neon/realtime` reactivity + React 19 `useOptimistic` to **Door Guest-List Check-In (`/admin/live`)** and **Client Portal Timeline & Messages (`/portal`)**.
2. **DJ Booth "Run-of-Show Cue Sheet" (`/admin/bookings/[id]/cue-sheet` & `/portal`):** Compile a booking's `timeline_items`, `questionnaire_responses` (including `pronouncingNames`, `announcements`, `vibe`, `specialNotes`), categorized `music_requests` (`must_play`, `special_moment`, `do_not_play`), and `vendors` into an offline-resilient **OLED Dark Booth Mode** (for Jordan behind the decks) and a crisp **1-Click Print / Save-as-PDF Coordinator Cue Sheet** (`@media print` in Central Time).
3. **Smart Batch Tracklist Importer (`MusicView` in `ClientPortal.tsx`):** Let couples and corporate clients paste 20–50 songs at once from Spotify, Apple Music, or plain text (`Song - Artist` / `Artist — Song`) with an instant preview table and single-transaction batch save.

## Progress
- [ ] Milestone 1: Upgrade `/admin/realtime` to SSR `initialData` + sealed query, and add sealed live queries for `/admin/live` door check-in and `/portal` booking timeline/messages.
- [ ] Milestone 2: Build the DJ Booth & Coordinator Run-of-Show Cue Sheet (`/admin/bookings/[id]/cue-sheet` + read-only non-financial print view in `/portal`) with OLED booth toggle and `@media print` stylesheet.
- [ ] Milestone 3: Add `music.batch_add` transactional portal command and the Smart Tracklist Paste Importer in `ClientPortal.tsx`.

## Surprises & Discoveries
- *(Record Neon Realtime deterministic SQL constraints or print pagination details.)*

## Decision Log
- **Decision:** Keep all sealed Neon Realtime queries strictly read-only, deterministic (`SELECT` without `now()`), and primary-key anchored (`id`), falling back gracefully to standard snapshot polling/hydration whenever `NEON_REALTIME_SECRET` / `NEON_REALTIME_URL` are unset in local dev.
  **Rationale:** Guarantees `/admin/live` and `/portal` work 100% offline/locally while lighting up live multi-device sync automatically whenever Neon Realtime env vars are present.
- **Decision:** Strip all financial fields (`totalAmountCents`, `depositAmountCents`, `balanceDueCents`, `paymentStatus`) from the Cue Sheet data loader by default.
  **Rationale:** A cue sheet sits open on a DJ booth laptop or gets printed for a wedding coordinator/show caller—commercial numbers never belong on a production run-of-show sheet.

## Plan of Work

### Milestone 1: SSR-Seeded Neon Realtime & Multi-Device Door / Portal Sync
1. In `app/admin/realtime/page.tsx`, fetch the initial 50 `leads` rows and call `sealAdminInquiriesQuery()` on the server (when `NEON_REALTIME_SECRET` and `DATABASE_URL` are configured), passing `initialPayload` and `initialRows` into `<LiveInquiries />` so the table renders immediately on first HTML paint without a client `POST` waterfall. Keep `POST /api/admin/live-inquiries` for `refreshQuery` token renewal.
2. In `lib/neon-realtime.ts`, add two new server-only query sealers:
   - `sealShowGuestListQuery(showId: number)`: Deterministic `SELECT id, show_id, name, email, phone, party_size, status, checked_in_at, created_at FROM guest_list_entries WHERE show_id = $1 ORDER BY id DESC LIMIT 500` (gated by `snapshot.operations` or `live.checkin`).
   - `sealPortalBookingLiveQuery(bookingId: number)`: Seals deterministic live queries for `timeline_items` and `messages` scoped strictly to `WHERE booking_id = $1` **only after** verifying `getNeonPortalMembership` for that booking's `clientGroupId`.
3. Add `POST /api/admin/live-guest-list` and `POST /api/portal/live-booking` renewal endpoints (`cache-control: private, no-store`), and integrate React 19 `useOptimistic` on guest check-in toggles and timeline status dropdowns so multi-staff door teams and couple-plus-planner sessions stay instantaneously synchronized.

### Milestone 2: DJ Booth & Coordinator Run-of-Show Cue Sheet
1. Create `lib/neon-cue-sheet.ts` (`loadNeonBookingCueSheet(db, bookingId, actor)`):
   - Authorizes either staff with `snapshot.operations` / `snapshot.sales` OR an active `portal_memberships` member (`client`, `partner`, `planner`, `parent`) belonging to that booking's `clientGroupId`.
   - Returns zero financial columns—only event date, venue, client group name, latest questionnaire fields (`coupleNames`, `pronouncingNames`, `ceremonyStart`, `receptionEnd`, `vibe`, `announcements`, `specialNotes`), ordered `timeline_items` (formatted in `America/Chicago` Central Time), grouped `music_requests` (highlighting **`DO NOT PLAY`** in a dedicated warning callout box and **`SPECIAL MOMENTS`** pinned at the top), and `vendors`.
2. Create `/admin/bookings/[id]/cue-sheet/page.tsx` (and a matching `"Open Cue Sheet"` button in `BookingsView` and `ClientPortal` `Overview` / `Timeline` tabs):
   - **Booth Mode (Default on screen):** High-contrast dark OLED surface (`#0b0d0b` background, large 18px+ Manrope type, tabular Central Time cues, sticky `"Pronunciations & Mic Cues"` + `"Do Not Play"` rail, interactive local check-off highlights for live show calling).
   - **Print / PDF Mode (`window.print()` button + `@media print` CSS Module):** Automatically switches to crisp black-on-ivory editorial typography (`11pt`, clean page-break rules, zero nav/chrome) ready to hand to a venue manager or save as a PDF.

### Milestone 3: Batch Tracklist Importer in `ClientPortal.tsx`
1. Add `lib/playlist-parser.ts`: Pure deterministic parser that accepts pasted multiline text (supporting `Song - Artist`, `Artist — Song`, numbered tracklists `1. Song by Artist`, and tab-separated Spotify/spreadsheet copies, up to 75 tracks per batch, sanitizing whitespace and rejecting URLs/scripts).
2. Extend `POST /api/portal/command` and `lib/neon-portal-command.ts` with `music.batch_add`:
   - Accepts `bookingId`, `requestType` (`must_play` | `play_if_possible` | `do_not_play`), and `tracks: Array<{ song: string; artist?: string | null; moment?: string | null }>` (`1..75` items).
   - Enforces `canRunPortalCommand(membership.role, 'music.add')`, `submissionKey` replay idempotency, and a single atomic Postgres transaction inserting all rows + one `audit_events` summary record.
3. Add a `"Paste a tracklist"` disclosure in `MusicView` (`ClientPortal.tsx`) showing a live parsed preview table (with per-row edit/remove) before committing the batch.

## Validation & Acceptance
- Add `tests/cue-sheet-and-playlist.test.mjs` testing:
  - `loadNeonBookingCueSheet` authorization (allows staff & matching portal members including `planner`, denies cross-group members, and asserts zero financial properties exist on the returned payload).
  - `playlist-parser.ts` parsing across dash, em-dash, numbered, and TSV formats.
  - `music.batch_add` PGlite transaction atomicity and `submissionKey` deduplication.
- `npm run verify`, `npm run verify:eve`, and `npm run build` exit `0`.
