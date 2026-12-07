# Final polish — 7 December 2026

Scope: resume site work with DNS explicitly deferred by the owner. Preview only; no production promotion.

## Changes
- Prioritize the opening owner photograph before secondary chrome artwork and scene thumbnails. Booking, scene labels, active outlines, and reserved thumbnail geometry remain available while imagery loads.
- Preserve the first photo through hydration; later scenes retain their shutter transition.
- Subset heading fonts from original licensed sources, preserving variable axes and licensing metadata, with renamed internal family names. Full original fonts remain available for characters outside the heading subset.

## Adversarial review
Desktop retains the original jersey image, gold brand mark, chrome artwork and clear booking hierarchy. Mobile has its own photo crop, signature and copy position; the brand does not rely on an unrelated accent color. The generous black space below the mobile booking links is intentional but remains a possible density refinement, not a proven 9/10 design result. Thumbnail space is reserved during loading rather than moving the controls. Actual fully loaded screenshots confirm imagery appears in all four selectors.

The slow-photo test confirms booking and all scene labels remain usable, secondary graphics wait, and image completion releases them. Accent text tests exercise both original-font fallbacks. Browser checks cover 320, 390, 768 and 1440 widths without horizontal overflow; scene advance, pause, manual selection, reduced motion, no-JavaScript booking, keyboard skip link and mobile menu Escape. Booking tests cover six contextual entries, neutral generic entry, required occasion, contact step, consent, retained fields on mocked error and mocked confirmation. No real inquiry or notification was sent.

Local verification: 129 tests passed; lint and typecheck passed; 61 preflight checks with no errors or warnings; production build passed. Browser flow and priority evidence is stored alongside screenshots. Deployed checks will be recorded after the preview finishes building.

## Deferred launch items
DNS and sender verification are deferred at the owner's request. Resend Free integration exists, but project key/sender configuration and a real notification delivery remain unverified. Signed-in private account journeys and field performance are not certified by these public-page checks.
