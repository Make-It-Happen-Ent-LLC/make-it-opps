# DJ YS migration handoff

Status as of November 3, 2026 (Central time).

## Objective and boundaries

Port the existing DJ YS ChatGPT Site to Next.js on Vercel, with working authentication, database, file storage, public experience, admin operating system, client portal, and live-event workflows. Preserve images, video, fonts, models, and other assets. Existing database records do not need to be migrated. This is a new repository and Vercel project; do not overwrite the older unrelated `johnnyc-9164/dj-ys` repository or its Vercel project. Keep Prospect Studio intact.

## Source and workspace

- Source Site: DJ YS — Website + Operating System, version 43, https://dj-ys-official.mplsjohnnycage.chatgpt.site. Source commit: `37a196cc0201c342d6b51f8101855a90e014fc82`.
- Working Sprite: `dj-ys-dev`, ID `sprite-7dbc0d12-2bf4-4c2f-b864-d81ab840a529`, https://dj-ys-dev-b33vt.sprites.app. Project: `/home/sprite/workspaces/dj-ys-app`; untouched source clone: `/home/sprite/workspaces/dj-ys-source`.
- Repository: https://github.com/mplsjohnnycage/dj-ys-sites-migration (private). Initial import commit `7fdc705`. PR #1 merged at `4ad4d5353d08cd1d53289ce358267e5e94102abf`.
- New Vercel project: `dj-ys-sites-migration`, ID `prj_4ATolAkRjpJGUmOdM1dSnFoqMb0g`, team `team_JSyn0ONxl6qIWJc9dtcGKxEc`. Connected to the new GitHub repository. It is not a working migrated production deployment.
- The original `dj-ys-migration` Sprite retains the earlier source clone and has checkpoint `v4`. The source Prospect Studio Sprite remains intact and has checkpoint `v71`.

## Assets and original application

The tracked source snapshot, including public images, videos, fonts, 3D assets, and `media-source`, was pushed to the new private repository. The original project also stores private files in R2: their inventory and transfer have not been completed. The app uses Cloudflare D1, R2, and ChatGPT identity; these have not been replaced. Original requirements include authenticated and authorized protected mutations, client membership checks, server-owned proposal totals, audited mutations, and permission-checked file downloads. Preserve these boundaries during the rewrite.

## CI and current verification

Vercel CI is enabled. PR #2, https://github.com/mplsjohnnycage/dj-ys-sites-migration/pull/2, adds Turborepo CI configuration and the previously ignored `build/sites-vite-plugin.ts`. On commit `739f82d`, Vercel CI run `SM6hT2DxAuNY6QTAQWClTYCE` passed its typecheck. The PR remains open. The Vercel preview failed because the existing build produces a Vinext/Cloudflare artifact instead of the `.next` output expected by Vercel. Do not represent typecheck as full app validation.

The original source's `npm run verify` had 16 failing tests before migration; assess the failures against the current source before changing them. The first imported baseline omitted the Sites hosting identity deliberately; PR #1 restored only the local D1/R2 binding names needed for typechecking.

## Work remaining

1. Inspect the app, feature matrix, migrations, integrations, and asset references; establish behavioral acceptance tests for public inquiries, admin, portal, guest list, proposals, file authorization, and webhooks.
2. Choose and provision a separate backend and authentication system. The owner accepts Clerk with Convex or Supabase, or Supabase backend/auth. No backend or auth has been provisioned for this migration yet. Preserve roles, membership, authorization, audit, and security boundaries; do not copy production records unnecessarily.
3. Replace D1 database access and migrations, R2 private-file storage, ChatGPT identity, and Cloudflare Worker/MCP assumptions. Inventory private R2 assets and agree how to preserve required files without exposing them.
4. Replace the Vinext/Worker build with a real Next.js build, fix baseline failures, add useful Vercel CI tests, and verify PR preview and deployment logs. Exercise desktop/mobile and authenticated end-to-end flows before treating the port as ready.
5. Set actual new project environment variables in appropriate environments; no backend or auth secrets have been set yet. Check integration credentials and domain ownership separately.
6. Complete review, merge the CI PR once its checks and preview are appropriate, then continue migration through reviewed PRs. Never cut over the original live site before the replacement is verified.

## Reusable development base

`developer-base-authenticated` is a separate Sprite, not a platform-wide default image. Checkpoint `v4` was created after installing additional CLIs; cross-Sprite checkpoint restore was unavailable when tested. GitHub CLI is authenticated as `mplsjohnnycage`; Vercel CLI as `johnnyc-9164`. Convex CLI and copied configuration are present, but Convex authentication has not been independently validated. Port CLI is installed; EU is the documented default, and it is not signed in. Codex and Claude were not logged in on the source when checked. A project-specific Prospect Studio Gemini key was not copied into the generic base.

The base includes Node/npm/npx, pnpm, Bun, Turbo, Git/GitHub, Vercel, Convex, Wrangler, Port, Python/uv, Go, Rust/Cargo, make/gcc, jq, curl, ripgrep, SQLite, SSH/SCP/rsync, and coding-agent CLIs including Codex, Claude, Gemini, Copilot, Cursor Agent, Pi, Grok, and Muse. Availability is not proof of authentication. Tailscale is connected as a distinct device `developer-base-authenticated`; Tailscale SSH is enabled but has not been tested from another device. Do not clone Tailscale's machine identity into other Sprites; enroll each separately. No service port should be exposed without determining its purpose and access policy.

## Private asset check update

An owner signed in and the asset inventory returned zero brand-archive objects; the documents table had zero registered documents. This does not rule out unregistered objects elsewhere in the bucket. Public tracked assets remain in the repository.
