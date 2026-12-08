# DJ YS Flagship review gate

Every DJ YS implementation turn begins with the exact current preview and production baseline. It ends with a browser inspection of that turn's candidate, or an explicit browser blocker. Do not infer visual quality from a successful build. Do not promote this branch.

## Repeat for every revision

1. Write the defect before editing: route, viewport, exact commit, what a buyer sees, and what the brief or live site does better.
2. Make one coherent change. Keep the approved three Arena assets, shutter treatment, and booking paths unless Johnny directs otherwise.
3. Run `npm run test:flagship`. In Chromium, look at the exact candidate and baseline at 390×844 and desktop, cover 320 and 375 for layout, and inspect cold first paint plus the first two seconds. Preserve viewport, network profile and timestamps. Record what's actually checked; fixture evidence is not hosted evidence.
4. Exercise the affected buyer action with keyboard and touch-size controls. For inquiries use intercepted responses only. No real lead, actual email, paid model, or production write.
5. Record `pass`, `fail`, or `blocked`, with evidence. Add a regression assertion for each accepted design rule. Roll back any loss of taste, legibility, accessibility or buyer flow. Do not count a failed or unbuilt candidate as a shipped win.

## Scoring (0–2 per dimension)

| Dimension | 0 · reject | 1 · keep iterating | 2 · passes |
|---|---|---|---|
| First two seconds | weak, obscured, wrong media or generic | clear, not stronger than live | distinct Jordan/arena identity immediately |
| Brand | gradients, colored glyphs, boxed dashboard or stock treatment | clean but anonymous | editorial restraint, authentic stage imagery and distinct typography |
| Conversion | dead, competing, hidden or misleading action | usable, missing context | one obvious next move, preserved intent and honest reassurance |
| Motion and access | clipping, flash, broken focus or trap | usable with motion/access friction | intentional shutter, stable settings, keyboard and reduced-motion behavior |
| Speed | reaches a hard failure, layout shifts or requests unnecessary assets | no failure found but targets unproven | measured lab budgets met; field status separately labeled |

A candidate is not ready to show as a replacement when any score is 0, there is missing browser evidence, or it lacks a decisive first-impression win. Aim for at least 8/10 with First two seconds and Brand both 2. Performance target: LCP ≤1.8s, CLS ≤.02 on repeatable mobile lab runs; hard ceilings 2.5s and .1. Field INP requires field data; report lab interaction measurements separately. Synthetic audio does not establish rights or hosted playback.

Use `docs/flagship-regressions.md` as the durable reject list. Revisit it before every change. Append evidence rather than erasing earlier failures.

## Mandatory adversarial critique per numbered round

Before editing a round, an independent reviewer tries to disprove the proposed improvement against the last usable candidate. Write one concrete attack (small phone and enlarged text, a cold/failed image, keyboard-only navigation, negative conversion paths, bogus proof, etc.), what was actually observed, and the highest-priority fix first. Every finding becomes a to-do with an action, a falsifiable exit test, status, and observed retest evidence if closed. The reviewer then targets the exact post-edit candidate; any later candidate needs a new receipt before closing that round. A retrospective critique is labeled as such and never retroactively presented as pre-edit work.

The evaluator counts a round only with an identifiable reviewer other than the author, exact-candidate SHA, concrete attack and evidence, and a nonempty list of independently retested to-dos. Missing, open, or blocked work is not a pass. Reviewers don't have to invent flaws: a successful attempt to disprove the improvement becomes a reusable guard and retest. For the second wave use `--from=11`; each window has ten separately checked rounds. This is in addition to the visual taste, audio and mobile-performance gates.

A critique must explicitly record `brandCheck: "none-observed"` or `"observed"`. Every observed anti-pattern needs an existing regression ledger ID, a concrete example and a prevention check linked to that round's to-do. A script assertion is preferred when a problem is mechanical. For creative judgment, record the precise side-by-side browser review condition and require another reviewer to check it. Record suspected but untested problems as open to-dos, not as defects already observed.

**Frontier bar:** The first two seconds must feel specific to DJ YS, not an editorial template with his name in it. Compare photo dominance, type hierarchy, and the film-to-content rhythm with live and the approved Noma/other motion references. The actual artist and event should be apparent without reading the proof strip, opening a form or playing an effect. A photograph-only matte for a controlled remake of the approved live composition is a review exception, not permission to add decorative gradients, frosted cards, or generic glow. Hold the preview if either the owner or reviewer sees a creative regression, regardless of test count.
