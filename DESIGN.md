# DJ YS Master Design System

## Current public direction — 4 December 2026

7 December booking completion: guided and continuous forms reveal server errors,
focus the full confirmation after success and restore entry focus when restarted.
Mobile contact fields use full-width rows; supporting legal and confirmation pages
share the Bricolage typography. Review: `docs/design-review/launch-readiness/REVIEW.md`.

7 December hero sequences: each experience now contains three four-second photo/film
moments before the next chapter advances. Noma-inspired horizontal image slices,
restrained photo drift and anchored branding retain the booking hierarchy.
See `docs/design-review/2026-12-07-hero-sequences/REVIEW.md` for observed reference
behavior, adversarial corrections and browser evidence.

7 December launch polish: one dominant DJ YS signature, visual scene thumbnails,
compact modern scene titles, cool-white editorial sections and original logo art.
See `docs/design-review/launch-audit/REVIEW.md` for screenshot-led critique,
corrections, fidelity decisions and release gates. The older stacked MAKE / IT /
happen opening is superseded. Public routing, booking context and protected
operating-system boundaries remain intact.

7 December owner-media revision: opening uses the supplied arena jersey photo,
original gold YS mark and original chrome Make It Happen artwork. Artist section
uses an Adobe background-removed microphone photograph, with the original face,
clothing and microphone preserved. Generated images served as composition studies;
they are not presented as event photography. The supplied wedding files have
incorrect “illustrative” filenames, corrected by the owner. Review and limitations:
`docs/design-review/2026-12-07-owner-media/REVIEW.md`.


6 December cutout revision: owner rejected the abstract metallic environment.
Artist presentation now layers the original photograph through an alpha mask,
the actual monogram, and native HTML typography, with GSAP scroll motion and
a direct booking action. See `docs/CUTOUT_MOTION_REVIEW.md`. This supersedes
the artist-section bronze/silver background experiments.

6 December brand correction: use the actual DJ YS and Make It Happen logo assets
as visual authority. Neutral black, white, graphite and cool silver; sharp
diagonals, beveled planes and controlled arcs. Bronze/amber environmental
artwork was rejected by the owner. Natural color in authentic performance
photography remains. The artist-section correction is documented in
`docs/BRAND_SILVER_REVIEW.md`; older gold references below are historical.

The owner requested a complete public-site redesign against Noma, Reverie and
Northlight. This supersedes the October MIH homepage selection below. Proposed
influences: Noma structure and interaction 50%, Reverie cinematic direction 30%,
Northlight editorial discipline 20%; these are direction, not measured scores.

The 6 December presentation revision uses film-led masked word reveals, a large
DJ YS signature and a native-scroll handoff. See `docs/STUDIO_CINEMA_REVIEW.md`
for the active opening and actual browser motion recording.

The active composition uses `studio-site` and `st-` styles in `app/studio.css`.
`StudioHome`, `StudioScene`, and `StudioExperience` own the public experience;
`WeddingExperience` retains a dedicated wedding narrative and contextual form.
Near-black #10100e and ivory #f3efe6, condensed Anton display, Instrument Serif
editorial text, italic serif accents, Instrument Sans body and DM Mono labels
form the shared system. Public routes use original supplied media. Generated
concept imagery is a composition reference and is not shipped as event evidence.

Motion includes a named GSAP arrival timeline, automatic eight-second hero
scenes with crossfades and manual pause, and progressive native-scroll media
settling. Reduced motion and data saving receive static scenes. All media is
silent by default; no essential content depends on WebGL or entrance animations.

Acceptance requires desktop and mobile screenshots, critique, correction and
retesting. The requested 9/10 design and 10/10 reliability rubric is a release
bar, not an independently verified rating. See `docs/STUDIO_REDESIGN_REVIEW.md`
for evidence, implementation comparisons and remaining environment limitations.
Private operating and client surfaces keep their existing task-focused design.

## Archived homepage standard — 9 October 2026

Reference: https://make-it-happen-entertainment.modulify.website/

The homepage now follows this MIH-first reference as a complete composition:
arena-film MAKE IT / HAPPEN opening; quiet Home of DJ YS identity strip; dark
editorial introduction; angled event bands; warm-paper about; six open service
rows; asymmetric real reels; paper mission; source-backed feedback; gold inline
inquiry; and a dark MIH closing wordmark. Four typography roles, generous spacing
and purposeful real imagery replace the earlier homepage composition. The old
Noma implementation remains in source history and as an unused component.

Use `mih-standard` / `mh-` scoped homepage styles. Preserve dedicated routes and
private tools. The continuous homepage form and guided booking form share the
existing inquiry validation, consent, payload, idempotency and server path.
Do not copy unverified numerical claims or testimonials from the visual reference.
Media provenance and factual substitutions are recorded in
`docs/MIH_REFERENCE_PROVENANCE.json`. This remains a review-only candidate.

## Design read

An editorial, cinematic, arena-scale artist brand with distinct paths for sports, weddings, corporate events, live performance, music, and private celebrations. DJ YS owns the first viewport; weddings remain a first-class world rather than taking over the master brand. The public surface can be expressive; the admin and portal must be dense, legible, and operational rather than decorative.

## Surface dials

| Surface | Variance | Motion | Density |
|---|---:|---:|---:|
| Homepage | 9 | 9 | 3 |
| Wedding pages | 8 | 7 | 3 |
| Corporate pages | 7 | 6 | 4 |
| Live pages | 8 | 7 | 4 |
| Admin dashboard | 5 | 3 | 7 |
| Client portal | 5 | 3 | 6 |

## Visual system
- Structural background: true black `#070707`
- Deep surface: warm black `#0C0C0C`
- Primary type: soft ivory `#F2EDE4`
- Secondary type: warm gray `#A59E93`
- Signature gold: `#D9AE5D`, used for decisions, links, and identity accents
- Warm paper: `#EFE7DA`, reserved for the wedding world and editorial relief
- Fine borders: translucent white, never thick neon frames around every surface
- Display typography: retain the original Anton-led identity and Barlow Condensed supporting route styles, with editorial line breaks. Instrument Serif italic remains the expressive accent; do not flatten it into sans-serif.
- Public body typography: Instrument Sans, readable 55–65 character measures. Private operator typography remains unchanged.
- Public utility typography: DM Mono, 12px / 1.5, consistent labels and captions. Preserve route-specific display scale and composition.

## Shape language
- Open editorial compositions on public pages
- Full-bleed media, fine rules, oversized type, asymmetry, and negative space
- Functional hard-edged panels in operator surfaces
- Rounded controls only where interaction benefits
- No repeated bento grid, default three-card feature row, decorative glass panels, generic purple mesh hero, or meaningless 3D blobs

## Motion contract
- One progressive WebGL canvas maximum
- GSAP master timeline with named scene labels
- DOM owns all copy, forms, navigation, exact values, and accessibility
- WebGL owns atmosphere, depth, route continuity, and crowd-energy abstraction
- Every effect must encode focus, momentum, state, continuity, or room response
- No autoplay audio, page-wide glitch, scroll trapping, endless random floating, or multiple active canvases
- Reduced motion receives complete static scenes and all conversion paths

## Route-specific rules

### Public marketing
- DJ YS owns the first viewport with an immediate availability path and real arena context.
- Sports, weddings, corporate, live, music, and private events remain one interaction away.
- The homepage previews each major world once; the dedicated route owns the full story.
- Conversion controls participate in document flow. Decorative teasers may never overlap the primary CTA at any viewport.
- Authentic media and approved relationship marks are publication-gated.
- No public package prices or fabricated proof.

### Admin operator cockpit
- Desktop-first command center with mobile access, not a marketing page.
- High information density, indexed tables, filters, stage controls, calendar, reports, and audit visibility.
- Minimal decorative motion; state and action feedback only.
- Never hide operational detail inside oversized cards.

### Client portal
- Calm, private, task-oriented visual language.
- Dashboard, questionnaire, timeline, music, vendors, payments, documents, and messages remain easy to scan.
- Roles change visibility; private financial fields never leak to planners or unauthorized members.

## Accessibility and performance
- WCAG 2.2 AA critical paths
- Visible focus and keyboard-complete navigation
- Minimum 16px body copy on public routes
- No WebGL dependency for meaning or action
- Dynamic WebGL import after critical HTML
- Mobile-specific scene simplification and capped DPR
- Images reserve dimensions; noncritical media lazy-loads
- Forms preserve values on error and expose accessible error summaries

## Impeccable passes applied
1. **Shape:** master-brand hierarchy, arena proof, distinct audience paths, one operating system.
2. **Critique:** removed generic DJ-package framing, eliminated competing hero controls, and cut repeated wedding and media sequences from the homepage.
3. **Distill:** kept one primary conversion action, one focused preview per world, and avoided equal-weight feature-card clutter.
4. **Overdrive:** retained a single scroll-directed WebGL performance field and cinematic arena proof.
5. **Animate:** purpose-driven scene progression and restrained interaction feedback.
6. **Audit:** semantic DOM, reduced motion, mobile navigation, focus, forms, and static fallback.
7. **Harden:** capability-gated canvas, error boundary, idempotent submissions, authorization, and rights gates.
8. **Polish:** official supplied marks, arena imagery, robust CTA spacing, route-appropriate crops, and consistent typography.

## 9 October 2026 preservation refinement
The rejected v37 redesign is retained in Git history. The v36 design, including
its corporate proof-grid correction, is the presentation baseline. Refinement
is limited to supporting text roles, clear labels and action destinations,
caption legibility, qualified copy, and purposeful photography within the
original frames. Keep full-bleed heroes, serif/condensed contrast, changing
scenes, room accordion, process sequence and scroll-controlled controller.
The v37 public-system/base/operations stylesheets remain archived but are not
imported. No authentication, backend, financial permissions, production data,
or deployment settings are changed. User visual review precedes publication.
