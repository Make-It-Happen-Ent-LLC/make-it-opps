# DJ YS — Bot 8 preview smoke (non-production)

## Purpose and exact scope

This is an **anonymous-only, GET-only** HTTP verification harness for the DJ YS **Vercel preview deployment**. It never submits inquiries, charges cards, calls a provider, opens an auth session, modifies Neon, or calls the legacy Sites deployment. It does **not** prove owner sign-in, Retell/Eve activation, multi-session isolation, backend data parity, source D1/R2 migration or production readiness.

## Commands

Run offline regression tests:

    node --test tests/djys-preview-smoke.test.mjs

Run read-only HTTP checks on an owner-approved DJ YS preview hostname only:

    DJYS_PREVIEW_URL=https://dj-ys-sites-migration-git-EXAMPLE-johnnyc.vercel.app node scripts/djys-preview-smoke.mjs

The URL is a placeholder. Use the deployment's actual HTTPS preview hostname. No credentials, tokens, query-string bypass keys or custom headers are accepted. Never place a Vercel protection bypass token in the URL or logs.

The tool issues exactly five requests with no cookies and no redirected navigation:

| Route | Expected unauthenticated status |
| --- | --- |
| GET / | 200 |
| GET /booking | 200 |
| GET /sign-in | 200 |
| GET /api/admin/snapshot | 401 |
| GET /api/portal/snapshot | 401 |

**Important distinction:** a 401 alone does not prove that the application returned the authorization response. Vercel Deployment Protection can return HTTP 401 with JSON containing the vercel_auth_enabled boolean marker and message Protected by Vercel Authentication. The harness inspects this marker and classifies both that response and Vercel SSO redirects as vercel_protection with passed=false. It returns only the classification; it never returns or logs the response body, tokens, or callback nonce. Therefore a protected preview is reported as **not yet application-verified**, not as a green route or an application failure.

For an application-level anonymous authorization check, run against an approved preview path where Vercel Deployment Protection has already been safely satisfied through an authorized test session, or use an explicitly approved private QA path that preserves deployment protection. Never disable preview protection or pass bypass secrets through this harness.

The tool returns JSON and a non-zero exit code when any check fails. Network and unexpected-status failures remain visible without exposing secrets.

## Required remaining release gates

These checks intentionally exclude owner/portal Clerk browser sessions, booking submission and Neon transaction traces, real Retell two-session privacy tests, live OmniRoute/Eve tool calls, Stripe webhooks, contract dispatch, object-storage data migration, and independent deployment approval. Perform each separately with its dedicated authorized environment and evidence. Do not merge PR #4 or promote the original Sites production deployment based on this smoke tool.

## Ownership

Bot 8 owns this isolated QA harness branch; Bot 7 independently reviews before merge; Bot 3 manages cross-agent task tracking. Bot 1's wedding/corporate funnel, Bot 2's Retell widget, the damaged shared Sprite Git worktrees and production configuration are out of scope.
