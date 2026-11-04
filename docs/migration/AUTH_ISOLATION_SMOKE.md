# Authenticated DJ YS Preview Isolation Smoke

Owner: Bot 3. Scope: DJ YS migration only. This is a **read-only, fail-closed** integration checker, not a way to provision Clerk roles, unlock Eve, migrate production data, or approve a release.

## What it proves when run with real accounts

1. The target is an exact, operator-pinned HTTPS `*.vercel.app` preview hostname.
2. The owner and unauthorized outsider have **different valid Clerk sessions**: each GET `/account` returns HTTP 200 with the configured expected Clerk subject rendered in its account page.
3. The owner GET `/api/admin/snapshot` returns HTTP 200.
4. The authenticated outsider GET `/api/admin/snapshot` returns HTTP 401 or 403.
5. Any Vercel protection redirect, Clerk sign-in redirect, owner backend 503, unexpected public response, missing credential, or network error **fails** the check. No POST, mutations, booking, payment or CRM writes occur.

This does **not** prove cross-user portal data isolation, live Eve/OmniRoute session ownership, booking→Neon persistence, or Stripe and contract delivery. Those remain separate release gates.

## Running safely

Prerequisites: exact preview hostname, two *independently signed-in* **different** Clerk test identities, an owner bound to `DJYS_BOOTSTRAP_OWNER_SUBJECT`, an outsider with no staff membership, and usable test-only session cookies. The hostname must be explicitly verified as a preview, not the production alias. The script enforces Vercel host pinning but cannot independently determine Vercel project/environment from the hostname.

Supply these values **privately at runtime**, through your approved secrets manager or a short-lived secure terminal environment (not chat, a PR, repo files, CI logs or Upsy messages):

| Variable | Purpose |
| --- | --- |
| `DJYS_PREVIEW_ORIGIN` | Exact HTTPS preview origin, no path or slash |
| `DJYS_EXPECTED_PREVIEW_HOST` | Exact verified hostname, pinning against credential exfiltration |
| `DJYS_OWNER_SESSION_COOKIE` | Owner Clerk `__session=...` cookie |
| `DJYS_OUTSIDER_SESSION_COOKIE` | Authenticated outsider Clerk `__session=...` cookie |
| `DJYS_OWNER_CLERK_SUBJECT` | Expected owner `user_...` subject |
| `DJYS_OUTSIDER_CLERK_SUBJECT` | Expected outsider `user_...` subject |
| `DJYS_VERCEL_AUTOMATION_BYPASS` | Optional project-scoped **automation** bypass secret for protected preview |

Then execute:

```sh
node scripts/djys-auth-isolation-smoke.mjs
```

Test the deterministic offline contract without any live credentials:

```sh
node --test tests/djys-auth-isolation-smoke.test.mjs
```

The probe sends the optional Vercel secret **only** in the `x-vercel-protection-bypass` header; it never places a token in a query string. This bypasses **Vercel deployment protection only**, not Clerk or application authorization. Do not disable preview SSO. See [Vercel's official automation bypass documentation](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation).

The output is deliberately boolean/status-code evidence with no response bodies, subject IDs, cookies, API keys or URLs. Failures exit nonzero. A pass requires owner and outsider identity proof **and** actual owner-allowed/outsider-denied app responses. Do not mark release green just because the offline unit tests pass.

## Security and rollout

- Keep cookies and automation bypass credentials ephemeral and scoped; revoke after testing.
- Never point this test at an unverified URL or production alias.
- Do not configure credentials in GitHub Actions until a secure approved secret-injection path and preview allowlist exist.
- This is an operator-run smoke tool: a future CI job must explicitly safeguard its runner environment and pinned host.
- PR #4 remains unmerged and production NO-GO until broader authenticated, Neon migration, provider, privacy and independent review gates are satisfied.
