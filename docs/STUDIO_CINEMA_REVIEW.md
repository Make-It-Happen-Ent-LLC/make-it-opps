# DJ YS — cinematic presentation revision

6 December 2026. Private review candidate; not deployed.

## Result

The opening is now a film title sequence with distinct language and composition
for each event world. It replaces the photo carousel and one-time entrance from
the previous review. The rest of the public site, dedicated event routes, forms,
private operations and authentication boundaries are preserved.

- **In the mix:** newly inspected original IMG_3035.MOV. Active mixing and hand
  movements; READ / THE / room.
- **Your night:** the existing original-derived first-dance excerpt; YOUR / PEOPLE.
  / Your night.
- **On stage:** newly inspected IMG_3539.MOV. A direct, animated rooftop performance
  moment; LIVE / IN THE / moment.
- **Corporate:** newly inspected IMG_4130.mov. CES booth and actual event context;
  GOOD / ENERGY. / Well timed.

Originals were inspected at multiple timestamps before selection. Two other
retrieved 720p clips were not selected. Source files, timestamps, native metadata,
hashes, output sizes and publication-review status are recorded in
[studio-cinema-media.json](studio-cinema-media.json). Source recordings are 4K;
web films are proportionally encoded at 1080 pixels wide, without audio or
synthetic detail. Every new delivery remains below 25 MiB.

## Motion system

Named GSAP shutter and language timelines reveal the film through a vertical
mask and stagger words through separate line masks on every scene change.
Headline words begin below their own masks with a slight rotation and settle
with controlled easing. This applies per scene, not only on first page load.

Native scrolling moves and scales the headline, expands the film field and shifts
the large DJ YS signature before the paper editorial section takes over. CSS
sticky positioning supplies continuity; there is no wheel interception, scroll
locking or artificial scroll driver. Supporting homepage headings settle into
their editorial position as they enter the viewport.

One eight-second GSAP scene clock controls visible progress and automatic scene
advance. Manual pause/resume preserves elapsed scene time and suspends the film.
Keyboard focus, document hiding and leaving the opening suspend ambient playback.
Manual scene selection pauses the sequence for inspection. Reduced motion and
save-data preferences receive complete static scenes with all conversion links.
Content, scene semantics, navigation and booking are native DOM elements.

## Visual review and corrections

[Concept](design-review/2026-12-06-motion/concept.png),
[desktop](design-review/2026-12-06-motion/opening-1440.png),
[mobile](design-review/2026-12-06-motion/opening-390.png),
[scroll state](design-review/2026-12-06-motion/scroll-1440.png).

[Watch the actual browser recording](design-review/2026-12-06-motion/browser-motion-review.mp4).
The recording captures rendered Chromium frames with real page interaction and
original frame timing. Only the initial blank browser-loading moment was trimmed.
It is not an image-generation animation or a fabricated UI walkthrough.

The concept and latest desktop/mobile captures were opened with view_image and
compared directly. The concept guided composition; its fictional person and stage
photo were intentionally replaced with authentic supplied footage. It was a working
concept, not a claim of separate owner design signoff.

| Comparison point | Implementation and correction |
| --- | --- |
| Typography | Large stacked condensed words and offset italic continuation; independent masks and stagger per scene. Actual glyph bounds tested down to 320px. |
| Identity | A large DJ YS signature anchors the opening, with Make It Happen Entertainment credit retained. |
| Media framing | Portrait originals occupy the right side on desktop with a left edge blend. Mobile fills the upper scene and places language below the face. No fake depth or generated performer is shipped. |
| Rhythm | Title sequence, persistent scene controls and a native-scroll handoff connect the film to the paper editorial content. |
| Palette | Existing #10100e and #f3efe6 system retained; actual performance lighting supplies color. |
| Navigation and CTA | Shared destinations retained. Increased button/control type after visual critique and moved the scroll prompt away from the booking CTA. |
| Responsive copy | Four scene variants checked at 1440×1000 and 390×844 (2× pixels), plus 320, 768 and 1024 widths. Tightened the longer italic phrases to prevent clipping. |

Above-the-fold copy changes are intentional: scene-specific language replaces
MOVE / the room.; DJ YS becomes the large stable identity; event links follow the
active film. Weddings remains prominent in the navigation and scene selection.
The concept's three scene controls became four to retain wedding discovery.
No numerical business claims, availability promises, prices or fake scarcity
were introduced. The implementation was visually verified against the concept's
hierarchy, typography, palette, framing, spacing and controls; authentic imagery
and the additional wedding scene are documented differences.

## Verification

The connected Browser control tool was unavailable and the Cloud browser had
failed to start earlier. Real Playwright Chromium supplied screenshots, interaction
checks and CDP frame capture. The same isolated public-rendering harness was used
because this checkout still lacks Clerk credentials. Repository auth was not
removed, bypassed or weakened; no production/private workflow was exercised in
that harness.

- Production build, typecheck and lint pass.
- Preflight passes all 61 checks.
- Full verification: 112 passes, the same 17 pre-existing failures; no additional
  failing test names compared with the saved baseline.
- Actual video time advances; scene advances automatically.
- Pause/resume stops and restarts video and the scene progress together.
- Offscreen suspension works.
- Mobile navigation and Escape work.
- Static reduced-motion states render complete text and omit autoplay videos.
- No-JavaScript, WebGL-disabled and save-data checks retain the complete title and
  visible booking path.
- Actual glyph bounds and page overflow checks pass at tested widths.

Machine observations are retained beside the captures. This does not certify live
inquiry persistence, signed-in workflows, comprehensive accessibility or global
performance scores. No deployment or database migration was performed.
