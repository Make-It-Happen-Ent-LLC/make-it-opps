# DJ YS Site — Consolidated Expert QA Defect Register
Date: 2026-11-04
Reviewer: Astra (Johnny-directed)
Target: PR #12 `bot3/djys-funnel-rescue` exact head `2f82605dbbc122c0857cf8694df8c68c079e06d1`
Intended repair branch: `astra/expert-polish` from that exact SHA.
Target base: `migration/native-nextjs-foundation`. `main` is out of scope.

## Evidence limits
- The supplied and PR-linked Vercel previews have not been renderable in the available browser context; the latest channel evidence records Vercel SSO / `net::ERR_ABORTED`. I have not claimed viewport, console, keyboard, form-submit or deployed HTTP passes.
- The fresh private-repo clone failed because this environment has no interactive GitHub credentials. Source remediation will use the connected GitHub API, based on the exact SHA above.
- No baseline screenshots are attached because the preview could not be rendered. Visual findings below are source/media evidence; screenshot-only cells remain BLOCKED and must be re-run on an accessible preview.

## 1. Visual / UX / hierarchy
### P1 — Public AI invitation can route to a staff login wall (source-confirmed)
`FunnelFrontDoor` conditionally links “Try the concierge in Preview” to `/retell-preview`. That page is intentionally staff-only after the Retell security change. A public wedding/corporate visitor can be sent to Clerk login instead of a conversation. No screenshot: preview access BLOCKED. Repair: keep public CTA on the verified inquiry form until a public-safe widget exists; never link staff tooling.
### P1 — Funnel hero lacks immediate DJ YS identity and premium vertical proof (source-confirmed)
Hero currently leads with generic MIH branding and “Elevated DJ, emcee…” without Jordan Townsend / DJ YS or his verified official roles. This fails the three-second wedding/corporate authority test. Source/copy-pack evidence; no screenshot due access block. Repair with verified identity and official DJ credentials, positioned directly under the lead identity.
### P1 — Active public media footprint is oversized (inventory-confirmed)
Foundation inventory is 233 public files / 171.3 MB; active first-dance video is 12,361,713 bytes. This harms load speed and can create cheap/slow first impressions. Poster exists, but browser delivery/playback is unverified. Repair compress/serve a derived video or make the poster the initial payload with deferred playback. Do not import unapproved Drive originals.
### P1 — Real DJ YS asset selection/rights/rendering cannot be confirmed
The funnel hero uses `/media/dj-ys-event-02.jpg`; other routes reference existing derivatives, but the approved Drive/IG manifest-to-render mapping and rights are not confirmed by viewport evidence. Do not invent provenance. Restrict new media to verified DJ YS assets; document any asset that must remain out pending rights.
### P1 — Full responsive visual acceptance blocked
Every route at 375 / 768 / 1440, including image focal points, menu, form, overflow and console, remains unverified because Vercel preview access is blocked. No baseline screenshots exist in this evidence set; re-screenshot each repaired visual issue after access is restored.
### P2 — Funnel currently presents multiple navigational actions before booking
Header includes full-site, wedding, corporate links; hero has separate wedding/corporate paths; inquiry and concierge actions add more. They compete with the single booking path. Need a consistent primary “Check availability” action and event-path links as secondary information architecture, with natural repeats carrying the same booking destination.
### P2 — Existing positive source evidence
Global reduced-motion handling is source PASS per corrected Bot 15/4 report; do not regress. Active derivatives and poster exist in the repo by Git tree evidence, but this is not deployed playback proof.

## 2. CRO / funnel
### P1 — Booking path competes with service exploration
The top-of-page wedding and corporate links do not immediately preserve a shared booking action; funnel CTA hierarchy is split among form, “explore” links, and concierge. Repair so wedding/corporate pages repeatedly converge to `/booking` with event context, with one primary action per page.
### P1 — Funnel does not put wedding and corporate proof within one screen
No official DJ credentials are surfaced in the hero, and corporate route lacks concrete verified past-work examples in its source review. This weakens the highest-value buyer paths. Add only copy-pack/repo-supported proof; no invented reviews or counts.
### P1 — Public concierge CTA is not a working public booking path
Staff-only Retell path defect above. Retell widget/account is unconfigured, so promise no live AI conversation. Route visitors to the verified inquiry form until public-safe provider setup exists.
### P2 — Contact submission and retry are not live-verified
Source reuses `/api/inquiries`, but preview POST → Neon persistence, consent/error handling and idempotent retry are blocked/not verified. Do not claim submitted inquiry E2E success.
### PASS — Buyer routes source presence
At this exact head, source review confirms `/private-parties`, `/proms`, event aliases, form choices, API allowlist, canonical paths, sitemap entries and Service graphs. Browser HTTP 200 and full click-through remain BLOCKED.

## 3. Retell AI
### P1 — Public funnel must not route to staff-only `/retell-preview`
Verified cross-PR conflict: public funnel CTA may point at Clerk-protected staff QA route. Remove this public link and keep staff access unchanged.
### P1 — Provider-side configuration absent (named account-side blocker)
Latest read-only Preview inventory found none of:
- `DJYS_RETELL_PREVIEW_ENABLED`
- `DJYS_RETELL_PUBLIC_KEY`
- `DJYS_RETELL_CHAT_AGENT_ID`
- `DJYS_RETELL_VOICE_PUBLIC_KEY` (optional voice)
- `DJYS_RETELL_VOICE_AGENT_ID` (optional voice)
No `OMNIROUTE_*` variables were found. Actual Retell agent IDs were not returned in structured workspace inventory. Only account owner can provide/create the real IDs and authorized public widget keys; do not invent them. Two-session isolation and inquiry-to-Neon path remain NOT RUN.
### P2 — Customer-facing promise must match capability
Current funnel says concierge pilot is being tested, but toggling it can link to a staff page. Until a public widget is configured and tested, route the conversation preference to inquiry details and do not imply the AI can capture a booking.

## 4. SEO
### P1 — Funnel metadata/canonical status needs exact-root treatment
Copy review identified root funnel takeover reusing generic homepage metadata; verify and correct title/description/canonical for weddings and corporate Minneapolis/Twin Cities intent. Root funnel is preview-flagged/noindex; production indexing behavior must remain explicit.
### P1 — Public media weight is the main speed defect
See Visual P1 inventory figures; compress/defer large payloads and retain poster/fallback.
### P2 — OG asset mismatch: `/og-home.jpg` vs legacy `/og.png`
Source/tests expect conflicting names. Reconcile metadata and test to one existing, correct brand image; verify file exists.
### P2 — Structured data and local intent need verification
Route Service graphs exist for the new buyer routes. Verify LocalBusiness graph, service pages' title/description/H1s, geographic Twin Cities wording, image alt text, and sitemap/robots/canonical behavior at exact PR head. Runtime crawl is not available.
### P2 — Speed/CWV not measured
No Lighthouse/Core Web Vitals from an accessible deployment. The current source inventory alone does not prove field or lab performance.

## 5. Brand / marketing
### P1 — Brand is hidden behind generic umbrella copy
Hero needs person-led DJ YS / Jordan Townsend identity and premium event positioning. Use only the copy pack's verified credentials and avoid unsupported “guaranteed” operational claims.
### P1 — Wedding and corporate confidence is not differentiated above the fold
Wedding couples need ceremony/reception context; corporate planners need documented, professional event proof. Keep weddings first, corporate second, with examples explicitly framed as past work rather than endorsements.
### P1 — Generic/unsubstantiated claims need cleanup
“Available for travel” is broader than verified current availability; safer evidence-backed wording is “Twin Cities, Minnesota · Travel inquiries welcome.” Verify wedding vendor-coordination/backup-plan promises before representing them as standard.
### P2 — Named testimonial/venue proof not yet substantiated in the available copy pack
The supplied IG content pack documents factual event work, not client testimonials with wedding-couple names and venues. Do not invent or relabel social captions as testimonials. Add named client proof only if the approved copy pack/repo contains it.
### P2 — Buyer routes lack discovery links
Current funnel navigation and service index do not clearly surface private parties/proms; add discoverable routes without crowding primary booking CTA.
### P2 — Public pricing
No verified approved public price source located in the reviewed channel evidence. Do not change prices or publish/infer prices in this repair.

## Order and status
1. Fix public CTA wall and primary booking-path clarity.
2. Fix hero identity/proof and metadata.
3. Reduce/defer oversized media only where source asset is verified and rights are clear.
4. Repair OG/schema/SEO/navigation items from exact source.
5. Re-run requested route × viewport screenshots, link/form tests, console check, and live Retell/booking checks when preview/provider access is available.

All screenshot-only and provider/live checks remain explicitly BLOCKED pending access/config. This register is the initial consolidated defect list, filed before source changes.