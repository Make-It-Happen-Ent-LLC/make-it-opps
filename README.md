# DJ YS Official

The DJ YS and Make It Happen Entertainment site connects event discovery, booking inquiries, staff operations and client planning. The application runs on Next.js 16 and React 19. Clerk supplies identity, Neon PostgreSQL 18 holds business records, and private R2 storage uses S3 over HTTPS. Vercel Eve is optional.

## Start locally

Use Node 26 from `.node-version` and the committed npm lockfile.

```sh
npm ci
cp -n .env.example .env.local
npm run dev
```

Open the local address reported by Next. Use development Clerk keys for browser sessions. For database features, provision a separate Neon branch and configure its pooled `DATABASE_URL` and a private `RATE_LIMIT_SALT`. Keep Preview and Production resources separate. Never commit `.env.local`.

The schema is in `db/neon-schema.ts`. Generate changes with `npm run db:generate`, review the SQL, then apply pending migrations from `drizzle/neon/` in journal order to the intended branch through the authorized migration process. A build does not apply migrations. See [the data model](docs/DATA_MODEL.md) and [operations runbook](docs/OPERATIONS_RUNBOOK.md).

## Verify a change

```sh
node scripts/verify-pristine.mjs
npm audit
npm run verify
npm run verify:eve
DATABASE_URL="" NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="" CLERK_SECRET_KEY="" npm run build
```

The test suite runs PostgreSQL transactions in PGlite. The Eve check compiles tool manifests with placeholders. `npm run verify:omniroute` makes live requests and requires separate authorization and a configured test provider. See [verification](docs/VERIFICATION.md) for the limits of each check.

## Find the contract

- [Product](SPEC.md) and [feature matrix](docs/FEATURE_MATRIX.md) map public, staff and client journeys.
- [Design](DESIGN.md) describes local type, tokens, components and interaction rules.
- [Architecture](docs/ARCHITECTURE.md), [integration boundaries](docs/INTEGRATIONS.md) and [security](docs/SECURITY_AND_PRIVACY.md) cover data access.
- [Agent contract](AGENTS.md) and [ExecPlan protocol](.agent/PLANS.md) govern implementation. A successful build alone does not authorize release.
