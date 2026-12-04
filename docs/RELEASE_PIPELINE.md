# Vercel release pipeline

Canonical source: makeithappenentllc/dj-ys-official. Deployment project: Make It Happen Ent LLC / dj-ys-official. Vercel hosts Next.js; R2 holds media. Work on feature branches, open a PR into preview, inspect Vercel CI (lint, typecheck, native tests), require Vercel build, and validate the protected preview on desktop/mobile including booking, owner/portal access, media playback and SEO. Only merge preview into main after approval and recorded verification. Never use --prod for review. Do not bypass failing checks. Roll back via the last known-good Vercel deployment if needed.

The native release suite is distinct from the historical ChatGPT Sites/Vinext suite (npm run verify). The latter has 18 failures on the unchanged December 4 baseline and remains available for repair; do not report it as green. The native build shim intentionally fails closed for legacy Worker-only D1 features; it is not a replacement for migrating those features to Neon.

Do not delete source media or branches until hosted delivery, rights boundaries, and recoverable backups have been verified. Never commit credentials, local build output or caches.

### Hosted verification and GitHub identity

The first authenticated preview build completed successfully on Vercel at commit a2c89f2. Vercel CI was enabled for the repository, but the initial agent-authored push was skipped as not_team_member. Use the actual authenticated, linked GitHub account for repository changes and verify the resulting CI invocation; never forge author metadata. A repository administrator must configure required checks on preview and main if they are not already enforced. Keep the deployment build gate in place even when Vercel CI is skipped.

### R2 readiness

Storage inventory (237 objects) and the origin delivery allowlist (10 live-verified paths) are separate. A stored key does not authorize public reads or imply a working Worker URL. Keep other existing website media app-bundled until the exact public asset and music rights are confirmed. After approval, expand the dedicated Worker allowlist, verify the exact origin with scripts/verify-hosted-media.mjs including byte ranges and excluded paths, then release the matching Next.js rewrite. Prove all selected hero films in the exact signed-in preview. Never replace the private bucket with a public bucket, republish rights-pending media, or delete fallback copies before hosted proof.
