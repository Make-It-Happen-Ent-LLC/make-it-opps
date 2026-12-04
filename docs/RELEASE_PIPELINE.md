# Vercel release pipeline

Canonical source: makeithappenentllc/dj-ys-official. Deployment project: Make It Happen Ent LLC / dj-ys-official. Vercel hosts Next.js; R2 holds media. Work on feature branches, open a PR into preview, inspect Vercel CI (lint, typecheck, native tests), require Vercel build, and validate the protected preview on desktop/mobile including booking, owner/portal access, media playback and SEO. Only merge preview into main after approval and recorded verification. Never use --prod for review. Do not bypass failing checks. Roll back via the last known-good Vercel deployment if needed.

The native release suite is distinct from the historical ChatGPT Sites/Vinext suite (npm run verify). The latter has 18 failures on the unchanged December 4 baseline and remains available for repair; do not report it as green. The native build shim intentionally fails closed for legacy Worker-only D1 features; it is not a replacement for migrating those features to Neon.

Do not delete source media or branches until hosted delivery, rights boundaries, and recoverable backups have been verified. Never commit credentials, local build output or caches.
