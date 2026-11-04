# DJ YS — buyer-preview readiness evidence (2026-11-04)

## Same-day presentation priority

The live Sites v43 production deployment remains untouched. All work stays on `migration/native-nextjs-foundation` / PR #4. The business objective is a verifiable $10k-capable web experience, not an invented claim that every outside integration is complete.

### Buyer access

A public browser visiting the raw Vercel Preview URL was redirected to Vercel Authentication, so the raw Preview URL is **not shareable with a buyer**. A temporary, eight-hour **Vercel shareable-link protection bypass** was created and verified using Chromium to open the real DJ YS homepage without signing in to Vercel. It leaves project-level authentication enabled. Treat the bypass link as a temporary capability: do not commit its secret, embed it in public site links, or assume it works on later deployment IDs. Use a separately generated share link for any new Preview deployment and revoke after the presentation.

### Actual mobile browser evidence

Headless Chromium/Playwright on iPhone-size 390x844, using the buyer-access link:

- Public routes `/`, `/weddings`, `/corporate-events`, `/sports`, `/live`, `/live-music`, `/music`, `/about`, `/press`, `/booking`, `/contact`, `/privacy`, `/terms`, `/accessibility`, `/media`, `/thank-you`, `/eve`: HTTP 200; zero JavaScript page errors; no broken images among immediately loaded assets; no horizontal overflow at 390px. This does **not** replace full-scroll visual/manual accessibility review.
- Home, booking, weddings and corporate routes also checked at desktop 1440px.
- In `/booking`, empty event validation fired, event selection and guided steps advanced, event/date/contact entries remained intact, and the submit action returned HTTP **201**.
- One clearly named synthetic QA lead (`djys-buyer-e2e-20261104@example.test`) was persisted through the **actual Preview API** and confirmed via read-only query of the dedicated DJ YS Neon branch: one lead, one internal follow-up task, one attribution touch, two lead audit events. The visitor received the actual saved confirmation, explicitly not a reservation. This record is test data, not a real customer. Do not delete records without authorization; future test cleanups should go through an explicitly approved process.

### What would still prevent an honest "every feature works" claim

- Preview has no Resend configuration: no `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, or `INQUIRY_NOTIFICATION_EMAIL`; inquiries **save to Neon** but no automated email receipt/notification goes out. This needs an authenticated, verified sending-domain provider and an end-to-end delivery test.
- The verified account initially had no owner role; `DJYS_BOOTSTRAP_OWNER_SUBJECT` was subsequently observed as a branch-targeted Preview env var. A **new Preview deployment** is needed to load it, and the actual signed-in owner must verify `/account` says `Active owner access` and that `/admin` loads. No staff-authenticated real browser test was performed.
- Clerk development instance still displayed generic `Sign in to My Application` inside the auth widget in the previous Preview. New auth CSS suppresses only the initial generic title/subtitle while retaining verification/MFA headings. Clerk application display name and actual Google social connection must be configured in the owner-controlled Clerk Dashboard for a production hostname.
- Eve customer/back-office agents are compiled but deliberately **disabled** until per-principal durable-session read ACL, production-style credentials, cost controls and live agent tests pass. Do not advertise Eve as running.
- Private storage credentials, real Stripe/contract provider events, backed-up/migrated legacy files/data, transactional email, payment acceptance, and authenticated client-portal E2E are separate gates. Unit and PGlite tests prove logic, not payment-provider activation.
- The temporary Vercel Preview remains a **buyer demo**. It is not a production promotion, merger of PR #4, or source Sites cutover.

### Repro / acceptance

```bash
npm run verify:next
npm run build
npm run verify:eve
npx eslint app/components/auth app/api/inquiries/route.ts
```

After a fresh Preview deployment, rerun the buyer-access Chromium checks for mobile/desktop, the auth title visibility check, and the protected admin sign-in using the intended owner's real Clerk session. Do not claim full authenticated E2E until that session check succeeds.

### Same-day incremental improvements (buyer-facing)

- Repaired mobile homepage booking CTA layout. Former 390px Chromium render squeezed “Check your date” into a 44px-wide media-control cell, splitting text vertically. Updated mobile grid now assigns primary CTA a full row, gives video controls the secondary row, and provides a single-line mobile header CTA. Browser-checked at 320, 360, 390, 430 and 650px; no horizontal overflow and primary CTA dimensions remain readable.
- Added a floating **customer Eve concierge entry point** to homepage and public service/booking routes. It uses the real `EveChatPanel` only if `DJYS_EVE_ENABLED=true`; while held it visibly explains that live AI chat is not available and gives the actual working booking link. Chromium tested its open, close, Escape behavior on mobile and desktop.
- Added an **Eve Ops launch button** inside the authenticated main admin overview. Authorization remains in `requireAdminPage`; agent tools still enforce subject-bound permissions. While live AI is held, the fallback is Command Center rather than a fake tool result.
- Added buyer-readiness acceptance tests for the mobile CTA, embedded Eve agent boundaries, and Clerk generic title styling. Important: integration visibility does not prove Eve's live model or provider connection.

### Same-day incremental improvements (buyer-facing)

- Repaired mobile homepage booking CTA layout. Former 390px Chromium render squeezed “Check your date” into a 44px-wide media-control cell, splitting text vertically. Updated mobile grid now assigns primary CTA a full row, gives video controls the secondary row, and provides a single-line mobile header CTA. Browser-checked at 320, 360, 390, 430 and 650px; no horizontal overflow and primary CTA dimensions remain readable.
- Added a floating **customer Eve concierge entry point** to homepage and public service/booking routes. It uses the real `EveChatPanel` only if `DJYS_EVE_ENABLED=true`; while held it visibly explains that live AI chat is not available and gives the actual working booking link. Chromium tested its open, close, Escape behavior on mobile and desktop.
- Added an **Eve Ops launch button** inside the authenticated main admin overview. Authorization remains in `requireAdminPage`; agent tools still enforce subject-bound permissions. While live AI is held, the fallback is Command Center rather than a fake tool result.
- Added buyer-readiness acceptance tests for the mobile CTA, embedded Eve agent boundaries, and Clerk generic title styling. Important: integration visibility does not prove Eve's live model or provider connection.
