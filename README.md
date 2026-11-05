# DJ YS

Weddings-first DJ website and private business system for DJ YS (Jordan Townsend).

It includes the public site, inquiry and lead capture, a master calendar with a private ICS feed, proposals, a client portal, live-event and guest-list management, and an admin area for staff. Public pages are built with Next.js. Accounts run on Clerk. Data lives in Neon Postgres through Drizzle ORM. Hosting is on Vercel.

## Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling and 3D:** Tailwind CSS 4, GSAP, React Three Fiber, Three.js
- **Auth:** Clerk (`@clerk/nextjs`), with staff and client membership checked on the server
- **Database:** Neon PostgreSQL, Drizzle ORM (`drizzle-orm`, `drizzle-kit`), `postgres` driver
- **Email:** Resend
- **Hosting:** Vercel
- **Node:** 22.13 or newer (see `engines` in `package.json`)

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in values
```

Environment variables are documented in `.env.example`, grouped by feature. Secrets belong in `.env.local` locally and in Vercel project settings for deployed environments. Never commit `.env*` files (other than `.env.example`).

Minimum for local pages to render: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `DATABASE_URL`. Add the Resend, calendar, and agent variables only for the features you are testing.

## Database (Neon + Drizzle)

- Schema: `db/neon-schema.ts`. Neon client: `db/neon.ts`.
- Generate a new migration after a schema change:
  ```bash
  npm run db:generate:neon
  ```
  This writes SQL to `drizzle/neon/`.
- Apply migrations to the DJ YS Neon database. The repo has no migrate runner yet, so run the SQL files in `drizzle/neon/` in order against `DATABASE_URL`, for example with `psql "$DATABASE_URL" -f drizzle/neon/<file>.sql`. Start with a Neon preview branch, then apply to production.
- Use only the dedicated DJ YS Neon database. Do not reuse a connection string from another project.

## Development

```bash
npm run dev        # Next.js dev server on http://localhost:3000
npm run build      # production build
npm run start      # serve the production build
```

## Test and check

```bash
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint
npm run test:next     # Next.js runtime, Clerk, Neon, and agent suites
npm run verify:next   # test:next + typecheck
```

`npm run test` and `npm run verify` run the older ChatGPT Sites test set. Prefer the `:next` scripts for this stack.

## Deploy to Vercel

1. Import the GitHub repository into Vercel. The framework preset is Next.js.
2. Add every variable from `.env.example` that you need under Project Settings > Environment Variables. Scope each one to Preview or Production. Keep `DJYS_EVE_ENABLED=false` and `DJYS_OMNI_LOCAL_DEV=false`.
3. Point `DATABASE_URL` at the Neon preview branch first. Apply the migrations (see Database above).
4. Confirm the Clerk keys match the environment (test keys for Preview, live keys for Production). Add the Vercel domain to Clerk's allowed origins.
5. Open a Preview deployment, check the public pages, inquiry form, sign-in, and admin area, then promote to Production.
6. After launch, set `PUBLIC_SITE_URL`, `MCP_RESOURCE_URL`, and `DJYS_SITE_URL` to the production origin, and set `DEMO_MODE=false`.

## Notes

- `wrangler.jsonc`, `db/schema.ts` (D1), `drizzle.config.ts`, and `.vinext/` are from the earlier ChatGPT Sites / Cloudflare build. Keep them only while that runtime is still in use.
- `.vercelignore` excludes `.env*` (except `.env.example`), local caches, and `media-source/`.
