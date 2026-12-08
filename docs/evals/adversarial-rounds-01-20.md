# Adversarial critiques and to-dos: rounds 01–20

These are retrospective critiques, not invented pre-edit sign-offs. Targets were previews 0b53eff and 756be6b; each next candidate needs a retest. The owner rejected the hard split direction, so the visual review does not pass even where geometry tests did.

## 01
**Attack:** The continuous-photo pitch fails on a cold cache if the rails and headline paint before the Arena image. A same-photo fallback existing in SSR is not proof that it paints in time or that the swap is stable.
**Evidence:** Revision-log F-007 records a real empty photo area on 0b53eff before decode. Independent hosted fetch: 0b53eff returned 200 and had no fallback; 756be6b returned 200 with a 9,992-character inline WebP and the original 768/1290 candidates. No controlled-delay paint was independently replayed.
- **DONE** Retain the same-photo fallback and original srcset.
  - Exit test: Exact hosted SSR includes both image elements; base64 decodes to the small WebP.
- **OPEN** Test the cold and failed Arena requests without relying on LCP.
  - Exit test: With the full-size response delayed 2 seconds and separately aborted, sample 0–2 seconds at 390 and 1363px; a recognizable Arena photo persists, and the sharp transfer is not a blank frame or crop jump.
- **OPEN / F-012**: The owner rejected the hard split despite correct box geometry. Retest the photo-first candidate against live by holding the exact approved Arena opener and comparing 0.5s and 2.0s on phone and desktop.

## 02
**Attack:** A monochrome arrow can still visually disappear in forced colors, or duplicate/degrade the CTA's accessible name across repeated instances.
**Evidence:** 756be6b hosted home has four Check your date scene CTAs; icon markup is aria-hidden, stroke=currentColor. Regression and copy tests 7/7. Existing lab checked desktop and 388px; forced colors not independently tested.
- **DONE** Keep inline currentColor SVG and do not count the icon in the label.
  - Exit test: Inspect all four hosted hero links; textual label is Check your date and the icon is aria-hidden.
- **OPEN** Run keyboard plus forced-colors CTA pass.
  - Exit test: On home and corporate at 320/390px: the icon and focus ring remain visible and accessible names announce once without a decorative glyph.

## 03
**Attack:** A quieter trigger makes it easier to look past the planner, and the plain button provides no dialog hint in its SSR semantics.
**Evidence:** 756be6b exact hosted SSR shows one Shape your night button, with no aria-haspopup, aria-expanded, or aria-controls. Revision log has keyboard/tap and current hosted opening evidence, but no discoverability or full focus roundtrip receipt.
- **OPEN** Expose that the quiet trigger launches a dialog without styling it like a competing primary CTA.
  - Exit test: Keyboard focus announces the trigger and popup type; Enter opens the dialog, Escape returns to the same button; check discoverability at 320px and 200% zoom.

## 04
**Attack:** The header subtraction wins at tall desktop height but cannot make a 740px-minimum stage fit below a 72px header on a 1366×768 laptop without a scroll or moving below-fold controls.
**Evidence:** Recorded 1363×936 hosted console ends at 916px. Independently inspected desktop CSS: stage uses height:max(740px,calc(100svh - 72px)) and a 740px minimum; at 768px view height 740 + 72 = 812px. Console clipping at that viewport is a browser test still due, not independently observed.
- **OPEN** Define and test short-laptop behavior, keeping the CTA and identity visible without squeezing touch targets.
  - Exit test: On the exact preview at 1280×720 and 1366×768, record vertical extents of logo, primary CTA, and scene console on first paint; intentional below-fold affordances must remain reachable and not be partially cropped.

## 05
**Attack:** Moving result content nearer the selector may create a dead-end if arrow navigation changes tab selection but pushes the focused control or result off the narrow viewport.
**Evidence:** Exact-source room semantic tests confirm four roving-tabindex tabs, one visible tabpanel and mobile panels before chart. Recorded mobile fixture gap 2–4px, and newer 200% fixture passes. Hosted keyboard sequence at a short narrow viewport was not independently replayed.
- **DONE** Keep tab/tabpanel wiring and panel-first reading order.
  - Exit test: Run room tests that compare all controls, panel IDs, hidden state and source order.
- **OPEN** Verify the real tab traversal and focus path under magnification.
  - Exit test: At 320px and 200%, use Right/Left/Home/End and Tab; focus stays visible, selected content reflects its tab, and Focus does not jump down into the chart.

## 06
**Attack:** Distinct text is not yet event-specific acoustic proof if users never hear the samples the timeline is supposed to demonstrate.
**Evidence:** Independent 756be6b hosted fetch verified Weddings names first dance and the planner, Corporate names speaker walk-ons and awards, and neither route has Preview 10s/15s or an audio element. Unit tests show the numeric descriptions are illustrative, not guaranteed output.
- **DONE** Preserve differentiated cues and avoid presenting target levels as guarantees.
  - Exit test: Corporate Formalities includes producer wording only; Wedding includes first-dance cues only; numeric examples remain labeled.
- **BLOCKED** Source cleared, attributable phase samples; do not add stand-ins.
  - Exit test: Each promised clip is tied to its approved source/rights and plays after deliberate click, with correct context and a silent fallback if unavailable.

## 07
**Attack:** Proof-before-roster is still thin if the similar booking-review links do not say what event they open, or the Arena interview reads like a third client testimonial.
**Evidence:** Independent 756be6b hosted SSR verifies proof grid precedes career list, exactly two named blockquotes, Arena separate as a plain paragraph with first-person-interview link, and duplicated link name Read the review for two event figures. Both currently point to one review archive.
- **DONE** Keep actual event proof before the roster and preserve the non-testimonial Arena markup.
  - Exit test: Hosted proof sequence is two sourced blockquotes and a linked interview, then career credits.
- **OPEN** Give the review links distinguishable accessible names without inventing anchors or venue details.
  - Exit test: A screen-reader links list distinguishes Devin's Hillman wedding review and Leila's Minnesota Opera gala review; when a stable deep link is not available, the archive destination remains truthful.

## 08
**Attack:** Principal-only proof may arrive well after the decision moment on service pages even though the homepage final CTA now has it alongside.
**Evidence:** 756be6b exact hosted home, Weddings and Corporate each render one guarantee. In hosted home it is inside the closing CTA grid; Weddings and Corporate mount it at the end of Room Energy, rather than inside either service's buyer CTA block. This is an actual structural discrepancy with the brief.
- **OPEN** Pair the guarantee with the service booking action, not a technical chart; keep one per route.
  - Exit test: At 390 and 1363px exact hosted Weddings and Corporate show the same short principal guarantee next to the intended booking CTA. DOM has one guarantee per route and CTA hit targets still measure at least 44×44.

## 09
**Attack:** data-paused=true can pass while an already-running slice shutter or allowed background scroller still moves. State alone is not a visual hold.
**Evidence:** Earlier 388px hosted receipt shows data-paused=true on modal open. Independent source audit: plannerOpen participates in stopped, which governs clock, drift and video; GSAP slice tween is created separately, so exact visual behavior during that short in-flight effect needs replay.
- **OPEN** Capture a real visual hold, including an already-running shutter or moving video under the modal.
  - Exit test: Open Shape your night during a scene change; compare film/opacity/progress and video currentTime at 0/400/1000ms. Nothing advances during the dialog. On closing, maintain the original pause choice.

## 10
**Attack:** An already-started decode and the 150ms headline wait may race with choosing the current scene or opening/closing the planner; stale promises must not switch room, flash copy, or restart playback.
**Evidence:** Static regression test passed against exact-source 756be6b: transition ID guards run after decode and after timeout, and cancel restores headline state. The checkpoint explicitly has no controlled delayed-media hosted replay.
- **OPEN** Exercise a real delayed decode and rapid return, with and without opening the planner.
  - Exit test: Delay wedding image 1s; click Weddings then Arena at four offsets (0, 50, 149, and 300ms relative to decode), including one repeat with planner modal. Arena remains active, current CTA event route does not change, headline opacity returns to 1, and no stale audio switch fires.

## 11
**Attack:** Cold-load insurance can appear successful in SSR yet flash dark during decode-to-paint handoff; the unthrottled decoded frame cannot disprove that.
**Evidence:** 756be6b-browser.md verified inline 7,492-byte same-photo poster in hosted SSR and eventual main decode only. StudioScene removes fallback when readiness changes; no controlled delayed-load filmstrip was run.
- **OPEN** Record a cold mobile filmstrip with the main Arena image deliberately held for two seconds, then released; compare the same crop before/after.
  - Exit test: In a cache-disabled 390px browser, a recognizable same-photo poster is painted before release; every sampled frame through 350ms after release retains visible photo in the film rail, and full source replaces it without a geometry jump.

## 12
**Attack:** One desktop currentSrc reading can miss inappropriate image selection at the 760/944px breakpoints or DPR 2–3, when the same width hints pick a different source.
**Evidence:** Hosted browser evidence measured an 857px rail and 872 CSS px candidate at one desktop viewport. Source restricts Arena to 768w and 1290w and repeats the sizes string in rendered and predecode paths. No cache-cold DPR/breakpoint matrix was reported.
- **OPEN** Audit the exact hosted currentSrc and network bytes on both sides of the two width breakpoints at DPR 1, 2 and 3.
  - Exit test: Use a fresh context per width/DPR. Exactly one initial Arena candidate is fetched; it is the smallest source that meets film width × DPR when available, or the highest supplied source otherwise. Verify pixel detail at 2× before accepting the source ceiling.

## 13
**Attack:** A failing opener may preserve pixels but leave motion/navigation stuck, announce the wrong failure, or lose the last valid scene when users select a different one.
**Evidence:** StudioScene catches opening decode errors without adding 0-0 to readyMoments and exposes a status message. Browser log says no controlled hosted blocked-image replay; behavior under actual error remains unrun.
- **OPEN** Abort both Arena image URLs without blocking other assets, then attempt a healthy manual scene change.
  - Exit test: Same-photo fallback stays visible, exactly one polite failure announcement appears, active Arena does not auto-advance for a full cycle period, and a subsequent healthy Corporate selection changes its selected tab, caption and loaded photo together.

## 14
**Attack:** Zero POSTs while viewing or opening the planner is insufficient if actual default generation ever sends a request or mounts an unconfigured AI action for a draft restored from storage.
**Evidence:** Exact-source Chromium and hosted browser already passed ordinary default generation without AI requests/control. FlagshipPlanner has a gated explicit request function. No restored-draft/rapid-submit browser matrix is reported.
- **OPEN** Replay configured-off behavior on homepage and booking from fresh and valid restored drafts, including repeated generation.
  - Exit test: Across both entry points, a request interceptor records zero POSTs to /api/flagship-planner/stream or external model origins; four deterministic phases remain visible and attachable, and no AI action appears in the accessibility tree.

## 15
**Attack:** The synthetic Press restart proof may not generalize to unselected or inline wedding entry points, especially if focus lands below a sticky header or moves twice.
**Evidence:** Browser report confirms one Press path with synthetic receipt. AvailabilityForm queries the currently visible guided heading or continuous first-name input. No complete entry-point matrix or sticky-header visibility check was run.
- **OPEN** Replay success → Send another request on unselected booking, preselected Corporate/Press, and any inline continuous form with intercepted local success.
  - Exit test: After keyboard activation, exactly one intended current-step heading or first-name input receives focus, is visible below sticky chrome, and the next Tab enters that step without encountering hidden controls.

## 16
**Attack:** The isolated reflow fix may be defeated by the full site's cascade or iOS text autosizing; hosted 320/390 document width at normal size does not validate hosted 200% text.
**Evidence:** Candidate local Chromium exact-source fixture passed both routes at 320/390/768/1440 and 200% text. Earlier baseline overflow at 320/390/768 was 403/407/800 CSS px; fixture candidate was correct width. Full hosted enhanced-text view and WebKit behavior remain unrun.
- **OPEN** Verify the deployed routes in narrow Chrome and a real iOS/WebKit browser with enlarged text and keyboard navigation.
  - Exit test: At 320 and 390 CSS px with 200% root text, Room Energy has no horizontal overflow or split words, each tab remains at least 44×44 CSS px and keyboard selection/focus still works without input hidden below chrome.

## 17
**Attack:** Moving Cue only off the axis is correct, but the plotted ranges still lack explicit weighting and the SVG is hidden from screen readers; users must have an equivalent route through the tab list without mistaking examples for measured room levels.
**Evidence:** Hosted Corporate and SSR show no formalities dB value; prior fixture proves only three ranges. Source provides active panel telemetry and an examples-not-specifications note. No screen-reader traversal or text equivalent audit was reported.
- **OPEN** Walk the complete phase selector with a screen reader and compare the readout one by one against the three plotted ranges.
  - Exit test: Keyboard-only users reach all four phases, hear range plus illustrative status for each numeric phase, and hear only cue timing for Formalities; there is no 79dB inference or assertion of standardized live measurement.

## 18
**Attack:** Low-priority lazy attributes don't prove below-fold bandwidth is isolated; early Chromium heuristics may still fetch multiple thumbnails and a user scrolling fast may see blank image cards.
**Evidence:** Fixture seven-width check observed lazy/async/low hints and reserved dimensions. MediaArchive has 250px observer warmup. Browser report does not isolate eligible gallery requests on a controlled slow connection or test fast scroll/offline failure.
- **OPEN** Capture the hosted cold request waterfall under mobile throttling, then scroll rapidly to the gallery and force one secondary image failure.
  - Exit test: No secondary card steals high initial priority before Arena paints; card footprints stay reserved, fast-scroll links are immediately visible/focusable with accurate names, and an image failure does not erase navigation or shift the card.

## 19
**Attack:** A quieter homepage closing group can look complete while the promise sits far from the actual buyer action on Weddings or Corporate, where RoomEnergy itself also renders a guarantee.
**Evidence:** Fixture seven-width result measures 146px reduction in desktop closing block. Source puts the home guarantee in the booking grid and a second service-surface guarantee in RoomEnergy. No equivalent hosted proximity check across all buyer routes was attached.
- **OPEN** Inspect the exact hosted principal claim and primary booking CTA on Home, Weddings and Corporate at 390px and 1440px.
  - Exit test: One clear principal commitment is adjacent in reading/visual order to the main booking CTA on each route; on phone both fit within one 844px viewport after CTA alignment, and repeated guarantee/credibility snippets do not crowd out the action.

## 20
**Attack:** A decode may resolve immediately before the 150ms headline fade or just after planner opening, letting an older scene commit underneath the dialog or on close.
**Evidence:** StudioScene guards delayed work with transitionId and setPlannerOpen and the hosted planner opens/closes. Browser evidence explicitly leaves slow-decode in-flight cancellation unverified.
- **OPEN** Control the target image response and exercise opening the modal during both decode hold and outgoing fade, then repeat after close.
  - Exit test: For both races and across five iterations, queued image/scene/label stays uncommitted while planner is open and immediately after close; reopening and Escape preserve focus, and a fresh manual selection commits exactly once afterward.
