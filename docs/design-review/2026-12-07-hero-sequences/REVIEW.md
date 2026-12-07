# Multi-moment hero — 7 December 2026

## Direction and reference observation
Owner requested multiple photographs or video within each hero slide, with stronger Noma influence. Inspected https://noma-template.modulify.website/ in Chromium at 1440 × 900, including timed opening states. Observed stable oversized branding over immersive imagery, thumbnail selection and horizontally sliced image displacement during transitions. Implemented an independently authored GSAP/CSS sequence using those interaction principles and DJ YS's supplied brand identity; no reference assets or source code were copied into the product.

## Implementation
Four experience chapters now contain three moments each. Each moment lasts four seconds before the twelve-second chapter advances. Arena combines three owner photographs; weddings, live and corporate combine their existing film with additional owner photography. Two levels of navigation let visitors choose the experience or a moment within it. The chapter resets when reselected. Manual moment selection pauses the clock. Pause holds both the clock and photo drift; hidden/offscreen/focused and reduced-motion states preserve the existing safeguards. Only the active moment mounts a video and transition strips. The next poster warms at low priority after opening-photo decode, while further imagery loads on demand. Brand, main copy and booking links stay independent of those media transitions.

## Adversarial critique and correction
- The first implementation put image layers above the contrast gradient. Restored explicit gradient stacking so controls and lettering stay legible over bright photographs. Extended the desktop lower gradient to protect the new moment labels over bright ice and wedding imagery.
- The initial first-dance crop cut off the groom's head on desktop. Repositioned it to 15% vertically and checked both viewports.
- Rejected the radio screenshot because social-media controls were baked into it. Used the original microphone photograph instead. That image appears in both live and corporate contexts; a stronger distinct corporate photograph would improve variety.
- The arena colleagues photograph has a baked-in corner counter. A restrained CSS overscan crops its edge without editing the original people or picture.
- Removed permanent transform promotion from all images; only the active transition creates five short-lived strip layers. The original opening photograph remains first in the loading order.
- The new moment controls add density. Kept them compact, keyboard-operable, with 44px touch targets and accessible names, rather than covering the booking path.

## Verification
Local Chromium checks exercise all 12 moments at 1440 and 390 widths, automatic moment advance, pause, chapter advance, booking visibility, no horizontal overflow, reduced-motion static behavior and manual selection. Review captures additionally cover 320 and 768 widths and a transition mid-frame; WebGL is disabled. Homepage axe scan: zero WCAG 2 A/AA and 2.1 AA violations. Screenshots named review-* are correction review evidence; scene-* captures exercise the full state matrix. No actual inquiry was sent. Final production build and source checks are recorded with the release.

DNS/email sender verification remains deferred at the owner's request. This is a protected review preview, not a production promotion or a claim that the full site's final design bar has been reached.

Final local results: 27 browser state checks passed with zero browser exceptions; additional pause/reset/video checks passed. 129 source tests passed; lint and typecheck passed; all 61 preflight checks passed without warnings; production build passed. Original scene typography and booking hierarchy were compared directly against actual 1440/390 correction screenshots and Noma's observed transition frames. Deployment verification follows the saved source version.

The first deployed preview (89c5b70) passed the same 27 browser state checks with zero exceptions. Desktop screenshot review identified faint new moment labels over bright ice. A final CSS correction extends the bottom gradient from 40% to 55%, followed by new desktop/mobile captures, all 129 source tests, 61 preflight checks and production build. The scene state machine is unchanged by this contrast correction.


Final corrected preview: https://dj-ys-official-lbkdr1sh1-make-it-happen-ent-llc.vercel.app (a6ad28f). Six targeted deployed desktop/mobile captures pass with no horizontal overflow, working booking links and no browser exceptions; the final homepage axe scan reports zero violations. Inspected final opening, bright ice and corrected wedding compositions. Production CSS rewrites the 0deg / 55% gradient to an equivalent top-down / 45% gradient; computed styles confirmed that equivalence.

Cold-cache synthetic mobile run on this corrected preview: LCP 2224 ms, CLS 0.01598, resource transfer 958,651 bytes, at 390 × 844, 80 ms latency, 300,000 bytes/sec down and 4× CPU throttle, reduced motion. This is one laboratory sample, not field performance or a controlled improvement claim.
