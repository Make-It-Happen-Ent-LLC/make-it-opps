# Layered original-media cutout and GSAP

User rejected the bronze/silver backdrop experiments and suggested real-media cutouts plus GSAP motion. This revision removes the environmental backdrop, keeps the monochrome brand foundation, layers the actual monogram behind YS and adds independent scroll motion to the portrait and two text layers. A direct booking action is added alongside artist and music links.

## Authenticity and construction

Image generation produced a transparency extraction from `artist-smile-1600.webp`. Its generated face was not accepted. Only the alpha channel is used as a CSS mask over the existing original-derived photograph. The deployed alpha asset has white RGB; it contains no visible generated portrait. Original image variants and their facial pixels are unchanged. The mask is contracted slightly and softened to limit background fringes. Cropped elbows originate in the real photograph; no invented body extensions are used.

The existing `djys-monogram-silhouette.svg` is used as a decorative background mark. No new logo is invented. Native headings, biography and links remain HTML. GSAP ScrollTrigger applies separate translation/rotation to the photograph, bold heading, italic heading and mark. Native scrolling is retained without pinning or scroll interception. Motion can be disabled with an explicit button and is omitted for reduced-motion and save-data preferences. Media queries rebuild the animation when the desktop/mobile breakpoint changes.

## Adversarial review

- **P1 prevented:** the image model changed facial details. Rejected its RGB output and used only transparency over the authentic source.
- **P2 corrected:** first pass showed green background fringes. Refined the alpha edge; an overly aggressive contraction was rejected because it cut cap/finger detail. Final mask uses a lighter contraction and a softened edge.
- **P2 corrected:** the decks produced an abrupt bottom edge. Added a dark lower transition; no new visual environment was substituted.
- **P2 corrected:** first positioning left too much separation between title and person. Moved the portrait inward to connect the composition while preserving complete headline words and an unobstructed face.
- **P2 corrected:** initial animation selected desktop parameters only once. MatchMedia now rebuilds on breakpoint and reduced-motion changes.
- **P2 corrected after motion recording:** the portrait could cover punctuation on the bold headline during scroll. Moved that text layer above the portrait; retained independent movement and kept the face unobstructed.
- **CRO correction:** the artist section now offers a direct `/booking` action, rather than requiring a trip through the biography. Tested on mobile: the link reaches `/booking`, with the real form present; no inquiry was submitted.
- **Remaining judgment:** this is an artist-section prototype, not completion of the whole-site ambition. The source has cropped elbows and strong colored event lighting. Edge treatment should remain subject to owner review, especially at large desktop scale. No conversion lift is claimed.

## Concept comparison

[Concept](design-review/2026-12-06-cutout/concept.png), [desktop](design-review/2026-12-06-cutout/artist-1536.png), [mobile](design-review/2026-12-06-cutout/artist-390.png). All were opened with view_image, as was a sample of the actual browser recording.

Compared: black/white palette; authentic colored portrait; cutout depth and monogram; two-family live typography; full readable headline; lower-left biography/actions; responsive portrait placement. Intentional differences from the image concept: original facial pixels, full existing biography, actual supplied filled mark instead of invented outline logo, smaller UI labels matching shared navigation, and a softer bottom transition. No changes to the opening's copy, routing or playback.

## Browser evidence

- [Actual browser motion recording](design-review/2026-12-06-cutout/browser-motion.mp4): 9.03 seconds, 1440×1000, from Chromium screencast frames with original timestamps, not generated animation.
- [Motion assertions](design-review/2026-12-06-cutout/motion-checks.json): real transforms change with scroll; pause reverts to static; enable restores animation; reduced motion returns `none`; resized mobile remains within viewport.
- [Viewport assertions](design-review/2026-12-06-cutout/browser-checks.json): 320, 390, 768, 1440, 1536 widths; no horizontal overflow, title glyphs in bounds, portrait and fonts loaded. Artist and music links work; keyboard skip link works; no-JS and WebGL-disabled public content remains available.
- [Booking check](design-review/2026-12-06-cutout/booking-check.json).
- [Verification summary](design-review/2026-12-06-cutout/verification-summary.json): build/typecheck/lint pass; preflight 61 pass; full suite retains 112 pass / 17 existing failures, with no new failure names.

The shared browser-control tool failed with its sandbox error. Real system Chromium through Playwright supplied screenshots, interaction checks and recording. Local public QA used a separate copy without locally unconfigured ClerkProvider/proxy; repository auth is unchanged. Vercel preview retains its configured auth. No migrations, external messages, payments or real submissions were performed.

Verdict: protected preview candidate; overall site remains REVISE. This is an adversarial self-review supported by direct evidence, not independent human approval. Conversion impact and authenticated persistence remain unmeasured.
