# DJ YS json-render — standalone

This branch is the standalone DJ YS product: json-render site (`app/`,
`lib/catalog.ts`, `specs/`), Neon-backed spec store (`lib/neon-store.ts`),
Eve dashboard agent (`agent/`, opt-in via `DJYS_EVE_ENABLED=true`).
Public media serves from Cloudflare R2 bucket `dj-ys-public-media`
(`lib/media-url.ts`); no media binaries live in this repo.

DJ YS does not live in any factory/platform. Do not add factory, Port,
claim-controller, OS-task, or harness machinery to this repo.

## Checks
- `npm run validate` — catalog-validate every spec version (strict).
- `npm run typecheck` — `tsc --noEmit`.
- `npm run build` — Next build.
- CI (`.github/workflows/ci.yml`) invokes `npm run factory:bootstrap`
  (= `npm ci`) and `npm run factory:verify` (= validate + typecheck +
  build). The names are legacy; the workflow file needs `workflow` token
  scope to rename. Do not reintroduce factory scripts behind them.

Production `dj-ys-official` is separate; no deploy/merge without Johnny.
