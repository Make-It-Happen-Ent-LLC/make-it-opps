# DJ YS · National Flagship delivery checklist

**Scope:** The full 330-line brief. **Branch:** `feat/djys-national-flagship`. **Baseline:** `4cfb674`. First private preview: `29b71dc`. Work remains preview-only.

The first preview was a partial implementation, not acceptance. “Preview” below means a piece exists in that build, not that it has passed every requirement. Close an item only with evidence or a plainly documented exception.

## 1 · Navigation and persistent state
- [ ] **1.1 · Integration + editorial:** Sticky 72px dark header and five eligible prefetched links; all four hero CTAs use exact arrow and route to the correct event; verify all six intent routes, Corporate label/caption, Press hero and preselected category, and Artists & Live active state plus true HTTP 308 redirect. First preview has the structural changes; exact press category and browser checks remain.
- [ ] **1.2 · Integration:** Mobile drawer at 320–1023, 44px close, Tab and reverse Tab wrap, Escape/backdrop/link close, focus return, no background scroll or collisions, reduced-motion behavior. Verify at 320, 375, 390 and breakpoint widths.
- [ ] **1.3 · Audio:** Root-layout mini-dock; a started excerpt or first-party mix survives in-app navigation, with title, time, pause, dismiss, 44px controls. No audio or provider request before interaction.
- [ ] **1.4 · Visual + integration:** Check all functional touch targets, 88px anchor offset, reduced-motion-safe smooth scrolling and route-top reset without defeating anchor navigation.
- [ ] **1.5 · Audio + booking + integration:** Accessible planner drawer; persist pause and volume locally; persist non-contact booking state, flexible date, venue, guests, selected vibes and blueprint in the tab; no autoplay.

## 2 · Authority and conversion copy
- [ ] **2.1 · Editorial + integration:** Keep signature words; no cold-load clipping; show Arena link immediately; source the exact authority subtitle, including 20+ years and 100+ rooms, before asserting those numbers.
- [ ] **2.2 · Editorial:** Principal-only guarantee beside the primary booking path on Home, Weddings and Corporate. Never write an unsupported claim about competing agencies.
- [ ] **2.3 · Editorial + booking:** Standardize primary/blueprint CTAs, budget label and Verizon/First Avenue captions; source the 24-hour commitment before using it; no deposit to inquire.
- [ ] **2.4 · Editorial:** One verified brand roster after the approach section; attributed, venue-specific outcome quotes for wedding, corporate and sports or an exact gap per missing quote.

## 3 · Editorial design system
- [ ] **3.1 · Visual:** Obsidian and archival off-white, readable secondary text, restrained neutral elevation and hairlines; no gradients, colored glow, pulsing decoration or stock clichés in the new treatment.
- [ ] **3.2 · Visual + integration:** Self-hosted, metric-compatible fonts; fluid display, headline, card, lead and body sizes; tabular telemetry; verify at 320–1536+ without wrapping regressions or layout shift.
- [ ] **3.3 · Visual:** Lucide 1.5 line weights and a real northeast arrow; small reduced-motion-aware CTA response.

## 4 · Signature interactions and booking
- [ ] **4.1 · Integration:** All four motion fixes: visible first paint, sequential 150ms-out/200ms-in copy, persistent pause, route reset. Motion uses transform/opacity and keeps the approved Arena cuts and shutter character; no black flash or pixelated substitution.
- [ ] **4.2 · Audio:** Four owner-cleared 15s clips, one-tap waveform with 24 bars, 350ms equal-power switching, an accessible global player and an honest archive, plus fixed-ratio click-only privacy-enhanced YouTube embeds. Test no initial audio bytes, focus/seek/mute/skip, crossfade and persistence. Approved direct audio and archive inventory are dependencies, not assumed.
- [ ] **4.3 · Room energy:** Actual interactive four-phase visualization on Weddings and Corporate with buyer-question headings, dB/BPM cues labeled illustrative, keyboard operation and phase samples only when sourced.
- [ ] **4.4 · Booking:** Quick Fill parses date, place, guests, event and vibes; six entry categories, auto-advance, flexible date, collapsible details, single column, contact/validation/pending/retry; retain Zod, honeypot, timing, idempotency, parameterized persistence and notification boundaries. Test without sending a real inquiry.
- [ ] **4.5 · Booking:** Home drawer and Booking planner, four-phase blueprint, verified track matches, copy and structured inquiry handoff, confirmation-only downloadable producer pack. Keep deterministic vs model-generated output explicit; verify stage/input/power, W-9 and COI statements before promising them.

## 5 · Layout, media and performance
- [ ] **5.1 · Visual:** Responsive editorial grid at 320, 375, 390, 768, 1024 and 1536+; no overflow, no clipped hero subtitle, no blank Corporate card. Compare screenshots against the first preview and current live baseline.
- [ ] **5.2 · Visual + integration:** Correct hero priority/fetchPriority and responsive format strategy, reserved media ratios and sizes, one-time 250px gallery preload. No duplicate fetching or synthetic hero photo.
- [ ] **Acceptance · Integration:** Hosted Lighthouse and Web Vitals evidence: mobile LCP ≤1.8s target / 2.5s ceiling; INP ≤80ms target / 200ms ceiling; CLS ≤.02 target / .1 ceiling; Lighthouse 98–100 where reproducible. Distinguish lab proxy from real-user INP. No claim of 60fps or timing without measurements.

## 6 · Brand fidelity
- [ ] **6 · Visual + editorial:** Judges like a music campaign, not a template: authentic live images, confident type, restrained color, bookable next step; handset first impression compared to existing live within two seconds. Keep approved photos, no smoke or generic visual replacement.

## 7 · Source ledger and search
- [ ] **7.1 · Editorial:** Verify principal artist, business, cities, years/count, sports roles, civic/label/venue/brand claims and official social URLs; distinguish official roles from event appearances. No unsupported claims.
- [ ] **7.2 · Editorial:** Production canonical base without tracking/token queries, route-specific metadata and 1200×630 cards; sitemap covers indexable canonical routes (redirected duplicate excluded), robots protects non-public surfaces, llms.txt contains verified facts only.
- [ ] **7.3 · Editorial:** One linked JSON-LD graph per page with home identity, services/breadcrumbs, verified music metadata, single H1 and factual buyer-question H2s. Check rendered outputs.

## Integration / release gate
- [ ] Integrate the five isolated work lanes with the existing branch and review each diff.
- [ ] Run tests, typecheck, preview build and hosted desktop/mobile flows. Validate form with synthetic interception only.
- [ ] Publish combined private preview; no merge to main, production promotion, invented approvals, real inquiry dispatch or billing.
- [ ] Report the exact commit, tests and unresolved evidence gaps against this checklist.
