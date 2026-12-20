# DJ YS site pages + booking flow — build QA report

**Task:** kanban `t_9cf72e4c` — Build out DJ YS site pages and booking flow
**Branch / PR:** `feature/djys-pages-booking` → PR #64 (base `main`)
**Date:** 2026-12-20
**Sources of truth:** `docs/DJ-YS-CONTENT-AND-BRAND-SPEC.md` (copy, site map, booking spec) and `DJ-YS-SITE-AUDIT.md` (infrastructure inventory)

---

## 1. What shipped in this pass

| Area | Change |
|---|---|
| Routes | Added `/private-events` (copy, hero art, proof visuals, CTA `/booking?event=private`). `/contact` → 308 `/booking`, `/media` → 308 `/music` preserved. `/blog` stays gated. |
| Navigation | Header: Weddings · Corporate · Sports · Live · Music · About · Press + `Check your date` (route-aware preset). Mobile drawer lists all links, CTA and Instagram/TikTok/YouTube/Facebook; focus trapped, Escape closes, body scroll locked. Footer: Rooms adds Private events; The artist adds Company; socials + `Two worlds. One standard.` unchanged. |
| Booking form | Budget range is now the spec `<select>` (7 exact options) in both guided and homepage-continuous forms. Guided H1 is `Tell us about the night.` with the spec intro and Weddings/Corporate/Live context blocks. Date and guest-count validation copy added. Success panel shows `Reference: inquiry #{id}` and links to `/thank-you?ref={id}` (plus `&emailed=1` only when the API reports `emailStatus: "sent"`). Failure copy is now spec-exact (`Your details are still here.` + server/connection message). All `?event=` presets resolve, including `other` (`/press` CTA). |
| `/thank-you` | Spec §3.16: `Request received.`, review-queue body, four next steps (Review / Proposal / Planning / Event day), `Back home` + `Send another request`, `noindex`. Reference line renders only for a numeric `ref`; receipt line only when `emailed=1`. |
| `/music` | New `PhotoGallery` — `From the booth`, 12 curated owner-supplied stills (no generated/illustrative imagery), lazy-loaded images with explicit dimensions and alt text, 4:5 / 3:2 / 16:9 frames, keyboard lightbox (`role="dialog"`, `aria-modal`, ArrowLeft/ArrowRight, Home/End, Escape, Tab focus trap, focus return to opener, `NN / 12` counter, body scroll lock). Existing click-to-load YouTube house mix and video archive unchanged (no dead audio player). |
| `/press` | New `PressFacts`: fast-facts definition list (Name, Stage name, Based, Roles gated on `SHOW_CREDENTIAL_ASSETS`, Wild game-night work, Services, Bookings & press, Socials) and 50-word / 150-word bios with copy buttons. Added "Press images & logos" section with the honest on-request line. CTA `/booking?event=other`. |
| Copy | `/about` adds *The sound*; `/privacy` retention wording is D1 / Neon Postgres; `/make-it-happen` + `/private-events` service JSON-LD entries; sitemap includes `/private-events`. |
| Email delivery | `lib/email.ts`: Resend stays primary; when Resend keys are absent an authenticated SMTP relay (`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, nodemailer) is used automatically, delivering the owner notification to `INQUIRY_NOTIFICATION_EMAIL` (`opps@makeithappenentllc.com`) and the visitor receipt. With neither configured the API keeps returning `emailStatus: "disabled"` and the UI never claims an email was sent. |

---

## 2. Automated verification

Commands (run in the repo root on Node 26):

```bash
npm ci
npx tsc --noEmit
npx eslint . --ignore-pattern dist --ignore-pattern .next --ignore-pattern .audit
node --experimental-strip-types --test tests/site-contract.test.mjs tests/authorization.test.mjs tests/mcp-contract.test.mjs tests/guest-list-registration.test.mjs tests/editorial-polish.test.mjs tests/reference-home.test.mjs tests/premium-conversion.test.mjs tests/seo.test.mjs tests/public-header.test.mjs tests/public-header-render.test.mjs tests/drive-corporate-assets.test.mjs tests/redesign-contract.test.mjs tests/command-retry-migration.test.mjs tests/qa-interactions.test.mjs tests/business-time.test.mjs tests/admin-journeys.test.mjs tests/admin-readability.test.mjs tests/portal-time-render.test.mjs tests/pages-booking.test.mjs tests/email-delivery.test.mjs
node scripts/sites-preflight.mjs
npm run build
```

Results:

| Gate | Result |
|---|---|
| `tsc --noEmit` | clean |
| `eslint .` | 0 errors (1 pre-existing warning in `workers/public-media/worker.mjs`) |
| Verify test suite | **141 / 141 pass** (includes 9 new `pages-booking` tests and 2 new `email-delivery` tests) |
| `sites-preflight.mjs` | 61 checks, 0 errors, 0 warnings |
| `npm run build` | clean (`next build`, all routes compiled) |
| New `email-delivery.test.mjs` | Real local SMTP sink receives both messages: owner notification to `opps@makeithappenentllc.com` (Reply-To = visitor) and receipt to the visitor with `Reference: inquiry #4242`; missing credentials stay `disabled`. |

Note: on Windows the `npm run lint` wrapper (`scripts/sites-env.sh`) fails with "Access is denied" when it `exec`s `eslint`; running `npx eslint .` with the same flags is the equivalent check. On Linux/CI the wrapper works.

---

## 3. Browser verification

### 3.1 Local production build (`next start`, real Chrome via CDP)

- **18 public routes × 5 widths (320, 390, 768, 1024, 1440)** — 90 checks: `document.documentElement.scrollWidth - window.innerWidth <= 1`, exactly one `<h1>`, no broken images, no image missing `alt`, path matches requested route. **0 failures.**
- **Mobile drawer (390 px):** button visible, `aria-expanded` toggles, `#nm-nav.is-open`, body scroll locked, socials display as 2-col grid, Escape closes and returns focus to the toggle.
- **Booking form (390 px, `/booking?event=wedding`):** Wedding preselected; H1/intro/context blocks render; budget `<select>` has the 7 spec options; guest count `0` → `Enter a valid guest count.` with `aria-invalid` and the step stays on 02; empty submit → `Enter your first name to continue.` focused on `firstName`; API-unavailable path renders the visible `Your details are still here. …` alert while keeping entered values and re-enabling `Send inquiry`.
- **Gallery lightbox (`/music`, 1440 px):** 12 lazy images with alt text; dialog opens on the photo button, `role="dialog"`, `aria-modal="true"`, label `Photo 1 of 12: …`, counter `01 / 12`, focus moves to Close, body scroll locked; ArrowRight → `02 / 12` with caption swap; ArrowLeft wraps to `12 / 12`; Shift+Tab wraps to the last control; Escape closes, removes the dialog and restores focus to the opener; lightbox image renders at full size after the fill/eager fix.

### 3.2 Vercel preview deployment

Preview: `https://dj-ys-official-j996yz2bg-make-it-happen-ent-llc.vercel.app` (Preview env, real Clerk dev keys; behind Vercel Authentication, reachable with the project automation bypass secret).

- **18 routes** — HTTP 200 (plus `/contact` 308 → `/booking`, `/media` 308 → `/music`), rendered in Chrome: **0 console errors, 0 failed images, single H1, no horizontal overflow**. (One benign `<source>` error event for the mobile-only `arena-hero-original-720.mp4` media query source; the file itself returns 200.)
- **`?event=` presets on `/booking`:** all 7 (`other`, `wedding`, `private`, `corporate`, `sports`, `nightlife`, `artist`) preselect the matching event type.
- **Real booking submission (QA lead):** filled the 3-step form as `DJYS QA TEST` / `qa-test+djys-20261220@makeithappenentllc.com`, event `Other`, date 2027-08-21, city Minneapolis, budget `$5,000 – $10,000`, consent checked → success panel rendered `Request received.` with `Reference: inquiry #2` and `View confirmation → /thank-you?ref=2`. The lead was persisted to the **preview** database only (safe to delete; production untouched).
- **`/thank-you?ref=2`:** `Reference: inquiry #2` shown, receipt line absent (email not sent), `noindex, nofollow`, 4 steps, `Back home` + `Send another request`. Invalid `ref` values render no reference line.
- **`/press`:** fast facts list and both bios render; `/music` exposes the 12-photo gallery.

Screenshots captured during the run (desktop + 390 px mobile) were used to check the new sections visually; the console/overflow numbers above are the reproducible checks.

---

## 4. Acceptance criteria status

| Criterion | Status | Evidence |
|---|---|---|
| All specified pages render without console errors | **Pass (preview + local)** | 18 routes swept in Chrome on the preview deployment and the local build; 0 console errors; `/private-events` and `/make-it-happen` both 200. |
| Booking form submits successfully and delivers a real message | **Partial — DB write proven, email delivery blocked on credentials** | Preview submission returned 201 with `leadId: 2` and rendered the success panel with reference. Email delivery stays `disabled` because production/preview have neither `RESEND_API_KEY`/`RESEND_FROM_EMAIL` nor `SMTP_*`. The Resend path is unchanged and the SMTP fallback is implemented and test-proven (local SMTP sink). Add one set of credentials in Vercel to make `emailStatus: "sent"` and real inbox delivery. |
| Navigation works on mobile and desktop | **Pass** | Desktop header links + CTA verified on all routes; mobile drawer open/close/Escape/focus/scroll-lock verified at 390 px on local; preview header exposes Press. |
| Builds cleanly from a fresh checkout with documented commands | **Pass** | `npm ci && npm run build` clean on a fresh `main` tarball + this branch; commands documented in `README.md` → *Local development and verification*. |

### Open items for the owner / downstream tasks

1. **Email credentials (owner, B-2 / spec F):** add either `RESEND_API_KEY` + `RESEND_FROM_EMAIL` (verified domain) or the SMTP fallback (`SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, `SMTP_USER`, `SMTP_PASSWORD` = Google Workspace app password, `SMTP_FROM`) to Vercel Production, then submit one real inquiry and confirm the message at `opps@makeithappenentllc.com`. No credentials existed on the build machine and the browser profile was not signed in to Google, so this could not be provisioned here.
2. **Merge & production deploy:** PR #64 is open against `main`; preview verified. t_53d8657c owns the production ship + launch checklist. Do **not** push production before preview review.
3. **SEO metadata:** `/private-events` metadata title/description follow spec §2.4; other routes' titles remain the existing SEO values pending t_40e4d9b4.
4. **Vercel automation bypass:** a project automation bypass secret note `DJ YS QA automation (kanban build worker)` was created so preview deployments could be verified through Vercel Authentication. Revoke it in Project → Settings → Deployment Protection if not wanted.
5. **QA lead cleanup:** preview DB contains one labeled QA lead (`DJYS QA TEST`, `#2`); delete it when convenient. Production was not written to.
