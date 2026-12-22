# DJ YS + Make It Happen Entertainment

Next.js application for the public DJ YS experience, client planning, and operator Command Center. The server uses Neon Auth, Neon PostgreSQL, private S3-compatible storage, and optional Eve agents. See [architecture](docs/ARCHITECTURE.md) and the [environment contract](docs/TECH_STACK_AND_ENV.md).

## Start in any agent or local environment

Clone the canonical repository and start from the integration branch:

```bash
git clone --branch v2-trunk https://github.com/Make-It-Happen-Ent-LLC/make-it-opps.git
cd make-it-opps
npm run factory:bootstrap
npm run factory:verify
```

Use Node 26 (minimum 24) and npm 11.21.3. The commands require no application credentials, start no paid agents, and run the same acceptance gates used by CI. See [AGENTS.md](AGENTS.md) and the [factory operating contract](docs/AGENT-FACTORY.md).

For isolated local web development, copy `.env.example` to `.env.local` only if needed, request scoped Preview/Development bindings, and run `npm run dev`. Never copy production secrets. Migrations are in `drizzle/neon/`; `npm run db:generate` generates but does not deploy migrations. Vercel AI Gateway uses project OIDC rather than a dedicated API key. Keep paid inference disabled by default.

See [verification](docs/VERIFICATION.md) and [operations](docs/OPERATIONS_RUNBOOK.md).
