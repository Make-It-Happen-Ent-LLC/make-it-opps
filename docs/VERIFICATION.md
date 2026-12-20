# Verification

Run from the repository root with Node 26 and the committed lockfile.

```sh
npm ci
node scripts/verify-pristine.mjs
npm audit
npm run verify
npm run verify:eve
DATABASE_URL="" NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="" CLERK_SECRET_KEY="" npm run build
git diff --check
```

- Require zero structural findings and zero advisories including dev dependencies.
- `verify` runs TypeScript, ESLint and the complete Node test suite. PGlite exercises SQL, migrations, transactions, replay protection and role boundaries. The original schema names are frozen in `tests/fixtures/schema-baseline.mjs`.
- Eve must compile exactly three customer and four operations tools. A model metadata warning is separate from allowlist validation. Live provider testing requires explicit authorization.
- Build in a clean environment without secret files. Database or identity initialization during compilation is a regression.

## Separate Preview checks

Record the SHA and Vercel Environment Variables scope. Use a dedicated Neon branch, synthetic identities and test objects. Check CinemaHome and each destination, event selection, legacy redirects, room navigation, Field Notes visibility, keyboard focus and reduced motion. Confirm signed-out denial on private APIs. With appropriate authorization, test staff and planner separation, a private asset through `/api/admin/assets`, Realtime renewal and Eve ownership. Report untested integrations explicitly.
