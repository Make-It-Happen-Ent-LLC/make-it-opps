> Historical evidence for an earlier implementation. This is not the current runtime, deployment status, or release checklist; see [architecture](ARCHITECTURE.md) and [verification](VERIFICATION.md).

# DJ YS — production QA and upgrade plan

**Audit date:** September 24, 2026

**Source:** `E:\Projects\DEV\DJ-YS-Website`

**Sites project:** `appgprj_6a98a19621c48191bae33aeabd55667c`
**Reference direction:** v14's editorial, arena-scale master brand, refined through the current v19 site.

## Release position

The public website has a strong visual base and working route shell. It is not yet honest to call the *entire* website and operating system production-verified. The latest reviewed public deployment was v19 at commit `944dd6a3b9917995a8c2ed5bf5d27243e78e6b3b`; new media, public UI, dashboard, and backend changes in this checkout are pending their own exact-commit verification and deployment. The production environment has `DEMO_MODE=false` and `SHOW_CREDENTIAL_ASSETS=true` queued for the next Sites deployment; this does not itself prove rights approval.

The bar for a premium release is coherent art direction **and** dependable business behavior: a visitor can understand the proof and request a date; the owner can handle that request through a real, auditable workflow; a client sees only the information they are entitled to see; failures never pretend to succeed. Price or aesthetic adjectives are not a quality score. The gates below are observable acceptance criteria.

### Verified snapshot, with limits

| Area | Evidence available now | Status / limit |
|---|---|---|
| Public routes | `/`, `/sports`, `/weddings`, `/corporate-events`, `/live`, `/music`, `/about`, `/media`, `/booking`, `/privacy`, `/terms`, `/accessibility` returned 200 during v19 browser review at desktop and mobile sizes; no broken images or horizontal overflow were observed. Booking advanced from step 1 to step 2. | Route shell verified. Final inquiry submission, every interaction, and all assistive-technology paths were not proven by that pass. |
| Impeccable comments | Four marked contrast/case issues were repaired and live styles checked in v19. | Recheck every text/video background and utility control after new edits; a few marked examples are not a site-wide accessibility audit. |
| Code and artifact | The repository `verify` command passed TypeScript, ESLint, 32 contract/authorization/guest-list tests, and 59 source preflight checks. The Vinext production build and hosting artifact validation passed, and the rendered HTML test passed separately. | These checks cover the current source tree; exact-commit publication and authenticated live workflow evidence remain pending. The earlier admin type, render-purity, guest-list bind, and stale-assertion failures have been corrected. |
| Data platform | Live D1 binding was reachable, with 35 tables and schema-version rows for the core, MCP-security, and operating-system migrations. R2 binding was reported. | D1 contained 10 leads, including one explicitly labeled smoke-test record; no genuine event, booking, show, portal, or content records were available for realistic end-to-end proof. |
| Protected UI | Unauthenticated `/admin` and `/portal` redirected to sign-in; unauthenticated `/api/admin/health` returned 401. | Owner-auth dashboard and client-auth portal **were not browser-verified** because the review session reached the sign-in challenge. Authentication, role, data isolation, and mutation flows require signed-in actors. |
| Integrations | Protected health code distinguishes D1/R2 from Resend, calendar write-through, payment reconciliation, and contract-provider configuration. | Email, contract, and payment providers were not configured in the inspected production environment. `ok: true` on `/api/admin/health` can still include integration warnings; it is **not** a launch-ready signal. |
| Media | Approved wedding selects were prepared as web videos/posters; a previously unused live-stage photo and three clearly illustrative, photoreal wedding images were incorporated. | Ten more Drive clips remain under “Needs Review.” The archive still needs a provenance, rights, image-quality, crop, and placement register before broader publication. |
| Performance, SEO, security | Build and route behavior have some evidence. | No measured production Core Web Vitals, accessibility conformance, search indexing, or penetration-test score is available. Do not invent one. |

## Priority 0 — conditions for claiming a production-ready system

Each item needs the stated proof attached to the exact release revision. A corrected source file alone is not a pass.

| Gate | Required change or check | Acceptance evidence |
|---|---|---|
| Guest-list integrity | The positional SQL bind mismatch is fixed and isolated in `lib/guest-list-registration.ts`; keep capacity and duplicate updates atomic. | The focused SQLite test now passes first entry, duplicate resize, capacity, canceled entry, disabled show, and expiry cases. Add concurrent-submission and check-in integration proof plus D1 readback before claiming the full live workflow. No wrong `show_id` or over-capacity confirmation. |
| Clean release checks | Rerun `npm run verify`, `npm run preflight`, `npm run build`, and `npm run validate:artifact` from the final checkout, using the repository's supported Bash runtime. Resolve type, lint, and contract failures without weakening assertions. | Exit 0 for all four, dated logs, artifact validation, and a saved version tied to the pushed commit SHA. The import-only `preflight --package` mode is not the source-checkout release gate. |
| End-to-end inquiry | Exercise `/booking` through a real, authorized production-like D1 write and review its appearance in the owner cockpit. | One lead, one next-action task, correct attribution, one audit event, valid acknowledgment, retained form values on error, duplicate replay idempotent, and no unsolicited email when email is unavailable. Use conspicuously labeled test data; clean up only with a scoped record ID and audit trail. |
| Signed-in authorization | Review `/admin`, `/portal`, proposals, files, exports, and all command APIs as owner, staff, allowed client, revoked client, and unauthenticated visitor. Verify Sites identity handling and the standalone Cloudflare Access JWT boundary independently. | Role matrix passes with server-side 401/403 where expected. Header spoofing, cross-booking document access, owner-only staff mutation, token guessing, and revoked access fail. Browser review shows real D1 data and honest empty/error states, not seeded demo cards. |
| Commercial truth | Keep proposal totals server-owned. Prevent a proposal, contract, payment, or booking from presenting “accepted/paid/confirmed” without a verified state transition. Configure providers only when accounts and credentials are supplied; otherwise show a clear unavailable or manual step. | Test proposal view/accept/decline/expiry; contract and payment webhook signature, replay and out-of-order events; reconciliation against D1; owner and client views agree. No card fields in the Site. |
| Private storage | Confirm R2 object inventory, upload type/size restrictions, D1 metadata, download authorization, file deletion/revocation, and fail-closed behavior on binding errors. | An allowed actor can upload/read the object. A wrong-role or expired actor cannot read its URL. Storage loss produces a recoverable UI error and logged incident, never a fake success. |
| Rights and claims | Record approval for Minnesota Wild/PWHL wording and marks, artist/tour relationship labels, supplied video and music, testimonials, and synthetic-image disclosure. The existing `docs/LAUNCH_CHECKLIST.md` rights boxes remain unchecked. | Every published asset and claim has source, owner, consent/license, usage scope, approval, expiry/review date, and instant-unpublish path. Hide unapproved marks/claims through the credential gate. No fabricated client or event proof. |
| Production controls | Separate “runtime healthy” from “launch ready”; add a required-provider checklist and alerts for failed inquiries, webhook reconciliation, auth anomalies, storage errors, and automation retries. | A dashboard/read-only health report names warnings and blockers; critical failures alert an accountable owner. Confirm backups/export and a restore rehearsal before depending on D1 for all operations. |
| Exact-release smoke | Publish only an exact commit and validated artifact after private preview. Review public routes, signed-in owner and portal, one safe inquiry, mobile navigation, reduced motion, and rollback procedure against that deployed version. | Version, commit SHA, environment revision, test timestamp, evidence links, and rollback target recorded. Zero unresolved P0 defects. |

## Priority 1 — make the experience and operation feel commissioned

### Art direction and media

1. Keep DJ YS dominant in the first viewport, with immediate route choices for sports, weddings, corporate, live, and availability. Use v14's bold editorial pacing: intentional negative space, typographic scale, restrained gold, and documentary arena proof. Avoid repeating one visual treatment or one video on every route.
2. Give each route a single visual thesis. **Sports:** timing and arena perspective. **Weddings:** human intimacy and clear planning process. **Corporate:** program precision plus room energy. **Live/music:** artist work and a curated, playable archive. The homepage is a preview; destination pages carry the full proof and conversion detail.
3. Build a media register for every source and derivative: original path/Drive ID, capture date and context, subject, photographer, aspect ratio, resolution, quality grade, rights status, generated-vs-documentary status, chosen crop/poster, alt text, and published locations. Review unused files, but reject soft, wrong-venue, misleading sponsor, or unlicensed assets instead of filling slots. Preserve the ten Drive “Needs Review” clips until reviewed.
4. Set a video treatment for each placement: short silent loop or deliberate play; stable poster; pause control; no autoplay audio; captions or meaningful transcript for voiced material; optimized formats; no offscreen decode; static reduced-motion alternative. Check the performance-film accessible name and playback state, which previously exposed “Unable to play media” before its lazy source attached.
5. Run a page-by-page art-director pass at 320, 390, 768, 1024, and 1440 px. Check crop focal point, face visibility, type line breaks, contrast over moving frames, pace, CTA prominence, and whether the copy accurately describes the media. Document before/after screenshots rather than relying on taste alone.

### Product functionality

1. Make the owner cockpit answer four questions on entry: what arrived, what needs action today, which bookings are at risk, and what changed. Real counts, source links, durable filters, role-safe exports, clear loading/empty/error/retry states, and activity history are mandatory. No fabricated asset counts or local-only mutation success.
2. Complete the inquiry-to-event chain with actual records: lead → task → calendar → proposal → contract/payment reconciliation → booking → portal → questionnaire/timeline/music/vendors/documents → final review. Each transition needs a clear owner, status, audit record, and failure recovery path.
3. Make the portal calm and useful: only booking-scoped data, progress and next actions, editable planning fields with save feedback, version history where collaboration matters, and visible revocation behavior. Financial values should be exposed only to the intended roles.
4. Show dependencies honestly. If email, calendar sync, e-sign, or payments are unconfigured, identify the specific missing service in the owner UI and keep the corresponding action disabled or explicitly manual. Test retries and webhooks in provider test accounts before enabling real actions.
5. Complete live-event operations: published show from real D1 data, ticket link validation, guest-list consent and capacity, duplicate update semantics, check-in, CSV safety, and expiry/closure states. The page must never invent a show from placeholder content.

### Accessibility and copy

Use [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as the critical-path acceptance target. Its minimum contrast is 4.5:1 for normal text and 3:1 for large text. Audit every eyebrow/kicker, outlined display word, pale-on-cream label, translucent video overlay, and utility button in its *actual* background state. Preserve the expressive condensed display type while replacing long all-caps body copy with sentence-case prose. Set readable body sizes and line lengths; make header links and touch controls comfortably targetable (44 × 44 px is the design target, while WCAG 2.2's minimum criterion has its own exceptions). Check visible focus, logical heading order, keyboard navigation and modal dismissal, zoom/reflow, error summaries, consent wording, and reduced-motion completeness with screen-reader review. A machine scan alone does not establish conformance.

### Search and conversion

Apply [Google Search Essentials](https://developers.google.com/search/docs/essentials): verify indexable canonical pages, sitemap/robots on the final host, unique title/meta/OG images, crawlable links, clear service and geography language, and no empty or duplicate public route. Add structured data only where the page genuinely meets [Google's structured-data rules](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data); validate eligible types before claiming rich results. Track anonymized route-to-availability funnel events (view, start, step, submit, success, failure) and source attribution with a privacy-reviewed retention policy. Establish a baseline before A/B work. No fabricated testimonials, venue relationships, scarcity, or conversion metrics.

## Priority 2 — polish after the core flow is proven

- Commission route-specific portraits, room photography, short performance cuts, and case stories from cleared documentary material. Use generated wedding scenes as clearly labeled atmosphere only.
- Add editorial proof modules with source-linked credits, captions and client-approved quotations; publish only records that have a claims owner and review date.
- Refine responsive motion transitions, poster sequences, and transitions between audience worlds after the performance budget holds on mid-range mobile devices.
- Add operational depth where demand proves it useful: saved dashboard views, scheduled reports, event run-of-show exports, calendar conflict resolution, and analytics cohorts. Avoid expanding the UI ahead of real workflows.
- Establish a measured conversion/content review cadence with owner sign-off, rather than equating more animations or more media with quality.

## Benchmarks and acceptance targets

These are **targets**, not measured scores for the current deployment.

| Dimension | Target and method |
|---|---|
| Speed | At the 75th percentile of real mobile **and** desktop visits, [Core Web Vitals](https://web.dev/articles/vitals) should meet LCP ≤ 2.5 s, INP ≤ 200 ms, and CLS ≤ 0.1. Record route-level field data; use repeatable lab runs for regressions while traffic is too low for field data. Keep hero poster and initial text available before video/WebGL. |
| Accessibility | WCAG 2.2 AA on booking, proposal response, guest list, owner workflows, and portal; zero critical keyboard, contrast, focus, form, or screen-reader defects. Include manual keyboard and assistive-technology checks at 200%/400% zoom. |
| Security/privacy | Risk-map protected workflows to [OWASP ASVS 5.0](https://owasp.org/projects/asvs?tab=main) controls. Zero critical/high findings before launch; test session identity, object-level authorization, input validation, rate limits, webhook signatures/replay, CSRF where relevant, and private-file isolation. Publish a retention/deletion owner and do not store card numbers. |
| Reliability | No 5xx on release smoke; no acknowledged write without a durable D1 result; idempotent inquiry/webhook/guest-list retries; recoverable partial failures; observable audit and alert path. Set an SLO only after monitoring and on-call ownership exist. |
| Content trust | 100% of public relationship claims, marks, documentary assets, and generated visuals have an approved provenance entry; no pending-rights item exposed through credential gates. |
| Release quality | `verify`, `preflight`, build, artifact validation, private preview, exact-commit deployment, post-deploy smoke, and rollback target are all recorded for each release. No P0 items open. |

## Specific QA matrix

| Surface | Scenarios to execute | Proof to retain |
|---|---|---|
| Public routes | Every route above at desktop/mobile; header and footer paths; 404; disabled WebGL; reduced motion; offline/slow media; alternate browser engines; 200%/400% zoom. | Route/status matrix, screenshots, console and network errors, accessibility notes. |
| Booking | Valid/invalid date and event type; step/back navigation; consent; retry after 400/429/500; duplicate submission; attribution; success. | Request/response IDs and one D1 lead/task/audit chain, with no duplicate. |
| Owner cockpit | Owner login; real snapshot, filters, exports, lead/task/calendar mutations, proposal creation and status changes, asset inventory, upload/download, errors/retry, logout. | Browser capture plus before/after D1/R2 and audit rows. |
| Staff permissions | Staff role scope; owner-only actions; removed staff; spoofed identity headers. | Expected 401/403 matrix and no unauthorized data change. |
| Client portal | Invitation and role join; allowed booking; wrong booking; planner vs client financial visibility; questionnaire/timeline/music/vendors/messages/documents; revocation. | Browser capture plus role-specific API responses and D1/R2 readback. |
| Commercial | Server price calculation, proposal token expiry/accept/decline; signed contract webhook; payment webhook, duplicates and out-of-order delivery; booking confirmation guard. | Provider test events, verified signature rejection, D1 state transitions, audit entries. |
| Live and guest list | Real show creation; closed/expired/disabled pages; capacity boundary; duplicate email; concurrent registrations; consent; check-in/export. | D1 row counts and statuses, user messages, no over-capacity confirmation. |
| Integrations/ops | Resend and calendar configured/unconfigured; D1 or R2 outage; automation retry/stop; backup restore; health warning vs ready state. | Incident log, alert receipt, recovery timestamp, no false success state. |
| Search/analytics | Sitemap/robots/canonical/metadata; structured-data validation; analytics events without PII leakage. | Crawl report, Rich Results Test where applicable, anonymized funnel readback. |

Run this matrix against a private review version first. Use dedicated test actors and explicitly labeled records; do not use real clients to prove destructive, payment, or outreach behavior. Repeat the compact smoke matrix after each production deployment and keep the evidence tied to the deployed commit, environment revision, and timestamp.

## Release sequence and decision record

1. **Fix and verify P0 code paths.** Record tests and D1/R2 readback. Remove test-only/demo behavior from live data paths. Keep inaccessible integrations visibly unavailable.
2. **Review content and rights.** Complete the media/claims register; publish only approved proofs. Confirm that `SHOW_CREDENTIAL_ASSETS` matches the signed-off register.
3. **Measure.** Capture production-like accessibility, performance, browser, SEO, and security baselines. Resolve failed gates and record any accepted noncritical limitations.
4. **Private version.** Save the exact verified commit to Sites; review desktop/mobile, owner and client sessions, fallback motion states, and the full business test matrix.
5. **Public release.** Verify audience, deploy exact version, run read-only route smoke plus one safe labeled transaction, inspect logs/alerts, and keep the prior version ready to restore.

**Release decision:** Ship the public and operating-system experience as “fully production-ready” only when every P0 gate has evidence and the acceptance targets above are measured. The current snapshot does not establish that decision; it establishes the concrete work and proof needed to reach it.
