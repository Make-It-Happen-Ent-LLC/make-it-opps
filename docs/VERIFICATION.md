# Verification

From the repository root with Node 26:

```bash
node scripts/verify-pristine.mjs
npm audit
npm run verify
npm run verify:eve
npm run build
```

`verify` runs TypeScript, ESLint and unit/PGlite tests. `verify:eve` compiles both agents with placeholder provider values and checks exact tool manifests; on Windows the local launcher invokes the installed Node CLI without changing the checker. The build must pass with application secrets unset. `npx drizzle-kit check --config drizzle.config.ts` checks migration consistency.

`npm run verify:omniroute` makes real authenticated provider requests and requires explicit server configuration. It is not an offline CI command. A green local suite does not prove deployed access, provider reachability, delivery, authenticated browser behavior, or live Realtime streaming. Record environment and observed outcomes when conducting those checks.
