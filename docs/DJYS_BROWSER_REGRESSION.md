# DJ YS release browser check

Additive smoke gate based on production source `0e70431f7e07151aace35871bbc1b07093d9599b` (`studio-launch-polish`). No production code changes. The status of GitHub CI, the Vercel build, and real browser behavior must be recorded separately for the same SHA; a pass against an alias does not authenticate its revision. Use the immutable preview URL and the Vercel deployment SHA from an authorized receipt whenever possible.

Run with Node 22.13+ and a Playwright Chromium provided by your QA runner (for example, install Playwright in a separate ephemeral directory and set `DJYS_PLAYWRIGHT_MODULE` to its absolute `playwright/index.mjs`). This patch does not change the site's dependency tree. Set `DJYS_CHROMIUM` if your runner provides its own Chromium. Browser results can be captured at `DJYS_BROWSER_REPORT`.

```sh
DJYS_BASE_URL=https://your-exact-reviewed-deployment.example \
  node tests/djys-browser-gate.mjs

# Local app under test (no writable production DB or email credentials).
DJYS_BASE_URL=http://127.0.0.1:3000 DJYS_INQUIRY_FIXTURE=1 \
  node tests/djys-browser-gate.mjs
```

The first run blocks all browser mutations, including analytics and inquiry POSTs. The second allows only intercepted, synthetic inquiry responses on loopback, never forwards an inquiry; it exercises consent, a non-receipt 2xx, a service error, retry id reuse, and the non-reservation receipt. Pair with existing `npm run test:next` (PGlite-backed real persistence tests) and a separately authorized isolated preview with a synthetic mail sink for an actual server/email receipt. Record the sink delivery or say unverified; never send to the production inbox from QA.

The behavior assertions are minimum release invariants, not a claim of design quality or improved conversions. Keep manual visual review for precise storytelling, imagery, motion/framing, and funnel clarity. Include 375/1440 screenshot pairs and the selected-segment proof with marketing-facing reviews. Checked positives cover reachable major paths, primary booking links, arena moments, motion accessibility, keyboard focus, denominator widths and a verified Minnesota Wild claim. The unsupported Anthony Edwards direct-DJ relationship is explicitly rejected.
