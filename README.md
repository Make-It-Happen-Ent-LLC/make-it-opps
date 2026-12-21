# DJ YS + Make It Happen Entertainment

Next.js application for the public DJ YS experience, client planning, and operator Command Center. The server uses Neon Auth, Neon PostgreSQL, private S3-compatible storage, and optional Eve agents. See [architecture](docs/ARCHITECTURE.md) and the [environment contract](docs/TECH_STACK_AND_ENV.md).

## Local development

Use Node 26 and npm:

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Fill `.env.local` with isolated development credentials. Never commit secrets or reuse production credentials in previews. Neon Auth settings are required for signed-in HTTP requests; the production build needs no application secrets. `DATABASE_URL` must target the intended Neon branch. Migrations are in `drizzle/neon/`; review the target before applying them. `npm run db:generate` generates migrations; it does not deploy them.

## Verification

```bash
node scripts/verify-pristine.mjs
npm audit
npm run verify
npm run verify:eve
npm run verify:omniroute
npm run build
```

`verify` runs typecheck, lint and PGlite/unit tests. `verify:eve` compiles manifests with placeholders; it does not prove a live provider or session. `verify:omniroute` makes real provider requests and needs configured credentials; it is not an offline CI check. See [verification](docs/VERIFICATION.md) and [operations](docs/OPERATIONS_RUNBOOK.md).
