# DJ YS release candidate — 9 October 2026

## Target and preservation

- Existing ChatGPT Site: `appgprj_6a98a19621c48191bae33aeabd55667c`.
- Baseline source: `b412258665ef0af7eced8d9f127432ecc284f0d3`; latest saved version at recon: 33 (not deployed); prior deployed version: 32.
- Save for review only. Public deployment is not approved.
- Native Sites hosting and ChatGPT authentication are retained. No authentication, role-policy, database schema, production record, secret, or audience changes were made.
- D1 `DB`, R2 `FILES`, admin, portal, proposal, calendar, guest-list, private-file, audit, and integration surfaces are preserved.
- The separate GitHub Next.js snapshot was not substituted for this application.

## Changes

1. One consistent public header now appears on artist, booking, live, music, and event pages. Current-page announcements cover every navigation destination. Wedding/corporate header booking links retain the selected event context. Keyboard focus keeps the header visible.
2. Two Corporate / Website Selects photographs from the supplied Drive archive populate the corporate proof section. Original JPEGs are preserved; responsive 480/768/1280-pixel WebP delivery variants reduce the full-width pair from about 2.8 MB to 299 KB without cropping or generative edits. The existing hero, performance video, and other media remain intact. `drive-assets-rc.json` records source URLs, exact file hashes, and publication-review status.
3. Repeatable tests now cover shared rendered navigation, asset integrity, and the actual built inquiry Worker against an in-memory SQLite D1 adapter. Verification scripts include these checks.

## Verification

- `npm run verify`: TypeScript, lint, 69 tests, and 59 preflight checks passed.
- Supported Sites production build and artifact validation passed.
- Built-Worker HTML, SEO, and inquiry persistence tests: 6 passed.
- Inquiry fixture verified consent rejection, complete contact/group/lead/task/attribution/audit persistence, high-priority corporate routing, retry deduplication, and transactional rollback after an injected failure.
- Anonymous requests to admin snapshot, portal snapshot, and admin assets received 401 through the native Sites authentication branch.
- Tests used an isolated in-memory database. External fetch was disabled and provider credentials were absent. No actual booking or notification was sent.
- Original source produced failing header regressions; the candidate passed them. Asset integration tests likewise failed before the photos were added and passed afterward.

## Outstanding release gates

- A local preview started successfully, but the browser could not reach its isolated loopback address. Candidate hydrated interactions, mobile layout, keyboard interaction, reduced motion, and WebGL-disabled visual states remain unverified. Baseline live screenshots are not candidate evidence.
- Live D1/R2 provisioning, migration state, configured admin identity, authenticated client/admin workflows, email delivery, and external-provider integrations were not exercised.
- The local D1 adapter is SQLite-based; it does not establish production Cloudflare concurrency, transport, or service availability.
- Drive access and website curation were verified. No standalone photographer/model/brand release was located for the new photos. Confirm publication rights before launch; no sponsorship or endorsement is asserted.
- Saving a version does not change the current public site. Public launch requires explicit approval after review.

Build output includes existing large-chunk and experimental-loader warnings; these did not fail validation.
