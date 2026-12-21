# Tech Stack & Official Package Rules

Baseline commit: `ee395061a093ba321bfc586906fb4ef631e1085f` (`review/djys-integrated`), promoted onto `v2-trunk` with Cloudflare Worker, D1, Wrangler, and Vinext legacy code removed and Cloudflare R2 retained strictly via S3-compatible HTTPS.

## 1. Official Package Invariants (Inline Reference for Agents)

- **Node.js `26.x` (`engines.node: ">=24.0.0"`):** Vercel Eve (`eve` `1.0.0-rc.3`) requires Node `>=24`. Node's native TypeScript runner (`node --experimental-strip-types --test`) runs the PGlite and unit suites without a compile step.
- **Next.js `16.4.5` (`next`, `eslint-config-next`):**
  - Middleware is named **`proxy.ts`** at the project root (not `middleware.ts`).
  - `npm run build` executes in CI with zero secrets. Never invoke database/storage/model initializers at module top-level when unconfigured.
  - When adopting Next.js 16 Cache Components (`cacheComponents: true`), request-bound readers (`await auth()`, `await currentUser()`, `cookies()`, `headers()`) must execute in dynamic boundaries or `<Suspense>`, and `'use cache'` must wrap extracted async data helpers rather than Route Handler bodies directly.
- **React `19.2.6` (`react`, `react-dom`):** Supports Server Actions, `useOptimistic`, and RSC streaming.
- **Neon Auth (`@neon/auth` `^0.9.0`, Managed Better Auth):**
  - `NEON_AUTH_BASE_URL` is the Auth URL for the Neon project that holds this app's database. `NEON_AUTH_COOKIE_SECRET` must be at least 32 characters.
  - `lib/auth/server.ts` creates the server instance lazily so `npm run build` still succeeds when those settings are unset.
  - `app/api/auth/[...path]/route.ts` proxies auth requests with `auth.handler()`.
  - `proxy.ts` protects account, admin, portal, and staff API routes with `auth.middleware({ loginUrl: "/sign-in" })`. Public marketing routes stay outside that matcher.
  - Session identity is read with `auth.getSession()` in `app/chatgpt-auth.ts`. Staff access still requires the verified subject plus an active staff row.
- **Neon PostgreSQL 18 + Postgres.js (`postgres` `3.4.8`) + Drizzle (`drizzle-orm` `0.45.2`, `drizzle-kit` `0.31.10`):**
  - `db/neon.ts` configures `postgres(DATABASE_URL, { max: 3, prepare: false, idle_timeout: 10, connect_timeout: 10, ssl: "require" })`. **`prepare: false` is mandatory** for Neon's transaction-mode pooler.
  - `drizzle.config.ts` targets `./db/neon-schema.ts` -> `./drizzle/neon` (`dialect: "postgresql"`, `strict: true`).
  - PGlite (`@electric-sql/pglite` `0.5.15` + `drizzle-orm/pglite`) executes real PostgreSQL transactions and SQL migrations in tests.
- **Neon Realtime (`@neon/realtime` `^0.1.2`, `@neon/realtime-react` `^0.1.1`):**
  - `NEON_REALTIME_SECRET` is strictly server-only (never `NEXT_PUBLIC_`).
  - Sealed queries (`createRealtime` + `rawSql`) must be read-only, deterministic `SELECT` statements (no `now()` or `gen_random_uuid()`) over tables with a primary key (`leads.id`).
  - Client components wrap `useLiveQuery(sealedQuery, { refreshQuery })` inside `<RealtimeProvider client={createRealtimeClient({ url })}>`.
- **Cloudflare R2 via AWS S3 SDK (`@aws-sdk/client-s3` `^3.1161.0`):**
  - `S3Client` in `lib/neon-storage.ts` MUST keep **`forcePathStyle: true`** and `maxAttempts: 2` for custom S3 endpoints.
  - `lib/private-storage-config.ts` validates `DJYS_STORAGE_PROVIDER="r2"`, 32-hex `DJYS_R2_ACCOUNT_ID`, optional `DJYS_R2_JURISDICTION` (`us` | `eu` | `fedramp`), allowlisted `DJYS_R2_BUCKET` (`dj-ys-media` | `dj-ys-files`), and `region: "auto"` against `https://<id>[.<zone>].r2.cloudflarestorage.com/`. Never fall back to another bucket on misconfiguration.
- **Vercel Eve (`eve` `1.0.0-rc.3`) & `jose` (`6.2.15`):**
  - `next.config.ts` wraps `withEve(nextConfig)` (`eve/next`) only when `DJYS_EVE_ENABLED === "true"`.
  - Eve route auth (`eveChannel({ auth: [...] })`) does **not** automatically enforce per-session ownership; `agents/*/channels/eve.ts` must enforce `claimEveSessionOwner` on `session.started` and `isEveSessionOwner` (`eve_session_owners` table) on every message, approval, and GET stream.
  - Customer agent (`agents/customer`) compiles exactly **3** tools: `browse_packages`, `check_event_window`, `submit_inquiry` (`approval: always()`).
  - Operations agent (`agents/operations`) compiles exactly **4** tools: `list_leads`, `create_followup_task`, `draft_proposal` (`approval: always()`), `find_businesses`.
- **AI SDK 7 (`ai` `7.0.179`, `@ai-sdk/openai-compatible` `3.0.84`, `@ai-sdk/openai` `4.0.122`):**
  - `experimental_decide` classifies explicit `audience` + `format` enums via `typesafe-ai/jev` (2.5s timeout, 0 retries) with deterministic local fallback (`suggestBooking`).
  - `createOpenAICompatible({ name: "omniroute", baseURL, apiKey, includeUsage: true })` powers Eve with zero silent fallback to other billing accounts.
- **Generative UI (`@json-render/core` & `@json-render/react` `0.24.0`):**
  - `defineCatalog` + `defineRegistry` (`lib/rooms-booking-catalog.ts`, `RoomsBookingAssist`) constrain UI specs strictly to `Recommendation` and `OpenBooking` with allowlisted `/booking?event=...` targets. Never allow model-supplied raw URLs or arbitrary component names.
- **Firecrawl (`@mendable/firecrawl-js` `^4.58.0`):**
  - Used server-side in `lib/firecrawl-leads.ts` (`POST /api/admin/lead-finder` and Eve `find_businesses`), rate-limited to 30 searches/hour per staff subject via `rate_limits`, rejecting queries containing emails or URLs so private CRM PII never leaves the server.
- **Zod v4 (`zod` `4.6.6`):**
  - Supports native v4 top-level validators (`z.email()`, `z.iso.date()`, `z.iso.datetime()`) alongside standard `z.object()` / `z.discriminatedUnion()`.
- **UI, Styling & 3D:**
  - Tailwind CSS v4 (`tailwindcss` / `@tailwindcss/postcss` `4.2.1`) bridged via `@theme inline` in `app/design-tokens.css`; `components/ui/*` (shadcn + `radix-ui` `^1.8.1`); `@ui-sdk/react` + `@ui-sdk/core` (`0.1.0-beta.24`); `three` `^0.185.1` + `@react-three/fiber` `^9.6.1` + `@react-three/drei` `^10.7.7` (`frameloop="demand"` inside `CanvasErrorBoundary`); `gsap` `^3.15.0`; `motion` `^12.43.0`.

## 2. Forbidden / Retired Packages (Must Remain Uninstalled)
- `@cloudflare/vite-plugin`
- `@cloudflare/workers-types`
- `@vitejs/plugin-react`
- `@vitejs/plugin-rsc`
- `react-server-dom-webpack`
- `vinext`
- `vite`
- `wrangler`
