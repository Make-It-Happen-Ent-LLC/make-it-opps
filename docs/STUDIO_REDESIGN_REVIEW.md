# DJ YS — public studio redesign review

4 December 2026. Private review candidate; no deployment performed.

**Superseded media selections:** the owner rejected the original review’s media
quality. See [the 6 December correction](STUDIO_MEDIA_CORRECTION.md) for the current
original-derived assets and screenshots. The 4 December screenshots below remain
historical evidence, not the current media selection.

## Direction and implementation

The owner's full-public-site brief supersedes the October MIH homepage selection.
Noma supplies the scene structure and interaction, Reverie the image-led restraint,
and Northlight the editorial rhythm. The proposed 50/30/20 influences are not scores.
No claim is made that this is independently established as the best DJ site.

The public homepage, event routes, artist/music/about/press pages, wedding planning,
booking, legal, confirmation and 404 presentation use the scoped studio design.
Admin, portal, proposals, guest-list persistence, database bindings, server-owned
financial values and authentication logic were not changed. Historical layouts
remain archived in source; they are no longer the active homepage composition.

- `StudioScene`: silent arena/wedding films and an after-dark scene, eight-second
  automatic progression, crossfades, real thumbnail controls, explicit pause,
  offscreen/document-hidden suspension, static reduced-motion/save-data fallback.
- Named GSAP arrival timeline and progressive CSS native-scroll media settling.
- `StudioHome`: full-screen opening, paper approach and asymmetric experience index,
  artist story, three planning steps and direct booking close.
- `StudioExperience`: route-specific photography and headlines with shared editorial
  details, existing official videos/archive, source-backed proof and booking context.
- `WeddingExperience`: dedicated first-dance narrative, ceremony/reception films,
  planning links, artist introduction and the existing contextual availability form.
- Shared navigation has keyboard containment, Escape, focus and scroll restoration.

## Concepts and screenshots

Evidence is in [design-review/2026-12-04](design-review/2026-12-04).

Composition references generated before implementation:
[opening](design-review/2026-12-04/concept-opening.png),
[experience index](design-review/2026-12-04/concept-experiences.png),
[booking close](design-review/2026-12-04/concept-booking.png).
These were working concepts, not a claim of separate owner signoff.

Representative rendered captures:
[desktop](design-review/2026-12-04/home-1440.png),
[mobile](design-review/2026-12-04/home-390.png),
[experience index](design-review/2026-12-04/experiences-1440.png),
[wedding mobile](design-review/2026-12-04/weddings-390.png),
[corporate desktop](design-review/2026-12-04/corporate-1440.png),
[booking mobile](design-review/2026-12-04/booking-390.png),
[mobile close](design-review/2026-12-04/close-390.png).

The Browser extension's control tool was unavailable. Cloud browser startup failed
with “the gaas-browser node_repl sandbox cannot be disabled.” Verification therefore
used real headless Chromium through Playwright, not a simulated renderer.
Reference websites were opened and photographed in Chromium as well.

The selected checkout lacks Clerk keys. A separate, temporary public-only review
copy omitted its Clerk shell/proxy so public layouts could be examined. Repository
authentication was left intact. Analytics requests were aborted in browser QA;
no fabricated API success responses or real inquiries were sent. This verifies
public rendering and client interactions, not authenticated deployment behavior.

## Visual fidelity ledger

The three concept images and latest browser captures were opened with `view_image`.
Implementation viewports: 1440×1000 and 390×844; additional widths 320, 768 and 1024.
Concepts were generated from the requested 1440 desktop composition and compared
at their generated image size; they are composition references rather than a
pixel-identical screenshot-cloning requirement.

| Comparison | Finding and correction / intentional difference |
| --- | --- |
| Opening hierarchy | Large condensed MOVE and italic serif continuation, minimal navigation, full-bleed footage and compact scene rail implemented. Corrected headline width to preserve the photograph. |
| Palette | Locked near-black #10100e and ivory #f3efe6. Removed legacy gold text and backplates that bled into the new composition. |
| Typography | Anton display, Instrument Serif editorial headings, italic serif accents, Instrument Sans controls/body and DM Mono section labels. Checked route and form typography in addition to the hero. |
| Editorial layout | Open asymmetric experience index with one tall image, two short images and corporate continuation. No repeated rounded card stacks. |
| Image treatment | Original supplied event photographs replace the concepts' generated event imagery and fictional portrait. Replaced an arena photo containing a social-gallery badge, corrected wedding crops and centered Jordan's portrait independently on mobile. |
| Spacing and continuity | Paper approach/index flow into a dark artist story, ruled process rows and booking close. Verified desktop and mobile sections, not only the opening. |
| Controls and icons | Lucide arrows/play/pause used consistently. Removed inherited black circles around header arrows; scene state and motion state remain visible. |
| Mobile | Separate heading scales, portrait crop, scene rail, menu overlay and stacked editorial rhythm. All tested widths have no horizontal overflow. |
| Booking close | Preserved large display/serif pairing, direct date CTA and personally reviewed availability language. Added explanatory process copy for decision clarity. |
| Footer | Existing social/press/legal destinations retained; artist performance destination added. Concept's public client-portal link omitted to preserve the repository's invitation-only navigation policy. |

Above-the-fold copy comparison: MOVE / the room. and Check your date are preserved.
Intentional additions are a scene-specific event link, DJ/emcee location context,
and separate Live and Music navigation links to retain the existing destinations.
No invented metrics, partnership promises, prices or scarcity were introduced.

The implementation was visually verified against the concept direction for copy,
layout, typography, palette, media framing, spacing, icons and responsive behavior.
It intentionally uses real supplied imagery and existing workflows rather than
copying the generated concept's fictional photographs. No unresolved clipping,
page overflow or broken-image issues remained in inspected states. This is not
an independent 9/10 rating, accessibility certification or global-best claim.

## Functional and build evidence

- Production `npm run build`: passed, including TypeScript.
- `npm run lint`: passed.
- `npm run preflight`: passed, 61 checks, no warnings.
- `npm run verify`: 112 passed / 17 failed. A baseline run before presentation
  changes had the exact same 17 failing test names; no additional failures remain.
  Existing failures include stale homepage/header/source assertions and migration
  expectations. They were not removed or suppressed to manufacture a green suite.
- Public-route screenshots: homepage, weddings, corporate, sports, live, music,
  about, booking, privacy, press, both wedding planning routes, artist performance,
  terms, accessibility, confirmation and 404 at desktop and mobile widths.
- Scene autoplay, pause, manual selection, destination link and offscreen pause:
  passed. Wedding video currentTime advanced; manual pause stopped playback.
- Mobile menu, focus wrap, Escape and body-scroll restoration: passed.
- Booking query context, three steps, Back, retained fields, validation and privacy
  link: passed. No inquiry was submitted.
- Reduced motion, no-JavaScript core content/booking link, WebGL-disabled rendering:
  passed. No client exceptions in interaction checks.

Machine-readable browser observations and interaction outcomes are retained beside
the screenshots. Authentication, actual inquiry persistence/email delivery,
private user journeys, data-backed guest-list operations, comprehensive assistive
technology testing, performance budgets and publication rights still require a
configured deployment and review. No migrations were applied because this change
has no schema changes and no configured live database. The requested 10/10
functional reliability standard cannot honestly be certified from this environment.
