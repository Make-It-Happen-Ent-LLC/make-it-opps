# DJ YS acceptance follow-up — 9 October 2026

## Planner financial privacy

The isolated acceptance test found that the v34 built application returned booking totals, balances, payment status, and payment schedules to a planner portal member. The same source implementation exists in deployed version 32. This is a source-level finding, not evidence that any live account accessed another person's financial data.

The candidate now omits these fields in the shared server-side portal snapshot for planners and unknown roles. This covers both snapshot GET responses and responses after portal commands. The UI omits the Payments tab and financial overview fields when those values are absent. Existing client, partner, and parent financial access is preserved, as is authorized owner access through the admin dashboard. Native ChatGPT identity handling, production grants, settings, secrets, and membership records were not changed.

## Isolated operational evidence

The actual built Worker was tested against an in-memory SQLite adapter implementing the D1 methods it uses. Synthetic trusted-edge identity headers represent test identities; this does not test the real ChatGPT login ceremony.

The test verifies:

- Anonymous and signed-in nonstaff callers cannot read the admin snapshot.
- A synthetic owner can read the operational snapshot and qualify an inquiry.
- Content-only staff cannot qualify a lead.
- A server-priced package produces a proposal and an accepted proposal produces a booking with the trusted total.
- Contract handoff remains disabled when no provider is configured.
- An invited client can open the portal, accept the invitation locally, and save a music request.
- An uninvited identity cannot read the portal, and a client cannot write to a different booking.
- Planner snapshot and command responses omit every financial field covered by the regression.
- Client payment schedule and owner booking totals remain intact.

No real database, real user identity, external email, contract service, or production booking was used. External network calls were disabled in the fixture.

## Verification and release limits

- `npm run verify`: typecheck, lint, 70 tests, and 59 preflight checks passed.
- Production build and artifact validation passed.
- Seven built-Worker HTML, SEO, persistence, and role-boundary tests passed.
- The financial regression was observed failing against v34 before the fix and passing against the rebuilt candidate.
- Existing v34 source and saved receipt remain available for comparison.

## Candidate browser acceptance

A retained server launched through the cloud desktop's native terminal made the isolated candidate reachable by its browser. This supersedes the earlier loopback-access blocker.

Verified without submitting an inquiry:

- Hydrated booking form: empty-event validation alert and focus, corporate selection and progression, step-heading focus, Back retaining the entered city, and keyboard tab order from City to Venue.
- Corporate header booking CTA: Enter activation reaches `/booking?event=corporate` with the event selected.
- Narrow 400 CSS-pixel viewport, using a resized native browser window and ordinary 125% zoom: menu opens, Escape closes and returns focus, About/Booking headers match, corporate responsive WebP photographs load, and no horizontal overflow was observed.
- Desktop About at 1180 pixels: unified header and current-page underline.

This was responsive browser-window testing, not mobile-device emulation. Reduced-motion preference was false; reduced-motion and forced WebGL-disabled states were not exercised because no supported setting control was available. No real sign-in, account selection, live data write, or Send inquiry action was performed.

Saving this candidate does not repair the public deployment. Public deployment still requires explicit approval. Live authenticated workflows, provider configuration, media publication rights, and reduced-motion/WebGL-disabled acceptance require their own evidence.
