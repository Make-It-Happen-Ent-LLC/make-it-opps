# Authenticated DJ YS Preview Isolation Smoke

Owner: Bot 3. Scope: DJ YS migration only. This is a **read-only, fail-closed** integration checker, not a way to provision Clerk roles, unlock Eve, migrate production data, or approve a release.

## What it proves when run with real accounts

1. The target is an exact, operator-pinned HTTPS hostname matching the **code-owned DJ YS project/team allowlist** `dj-ys-sites-migration-*-johnnyc.vercel.app`. Arbitrary `*.vercel.app` hosts and the known production aliases are rejected before any cookie or bypass credential is sent.
2. The owner and unauthorized outsider have **different valid Clerk sessions**: each GET `/account` returns HTTP 200 with the configured expected Clerk subject rendered in its account page.
3. The owner GET `/api/admin/snapshot` returns HTTP 200 with JSON proving `user.role === "owner"` and `user.providerSubject` equals the independently verified owner Clerk subject. A manager/staff 200 is not accepted as owner proof.
4. The authenticated outsider GET `/api/admin/snapshot` returns the DJ YS application response HTTP 401 with `{ error: "Admin authorization required." }`. Other proxy errors and Vercel Deployment Protection 401 JSON are not accepted as an application denial.
5. Any Vercel protection redirect/401 JSON, Clerk sign-in redirect, owner backend error, unexpected public response, missing credential, or network error **fails** the check. No POST, mutations, booking, payment or CRM writes occur.

This does **not** prove cross-user portal data isolation, live Eve/OmniRoute session ownership, booking→Neon persistence, or Stripe and contract delivery. Those remain separate release gates.

## Running safely

Prerequisites: exact preview hostname, two *independently signed-in* **different** Clerk test identities, an owner bound to `DJYS_BOOTSTRAP_OWNER_SUBJECT`, an outsider with no staff membership, and usable test-only session cookies. In Vercel, verify the deployment belongs to project `dj-ys-sites-migration`, is `READY`, has `source=git`, has `target=null` (Preview), and its Git branch is the intended PR branch. Set `DJYS_PREVIEW_DEPLOYMENT_VERIFIED=true` only after checking those deployment details. The script enforces the code-owned project/team hostname allowlist, excludes the known production aliases, requires the exact expected hostname, and requires that explicit operator verification flag; it does not independently query Vercel deployment metadata.

Supply these values **privately at runtime**, through your approved secrets manager or a short-lived secure terminal environment (not chat, a PR, repo files, CI logs or Upsy messages):

| Variable | Purpose |
| --- | --- |
| `DJYS_PREVIEW_ORIGIN` | Exact HTTPS preview origin, no path or slash |
| `DJYS_EXPECTED_PREVIEW_HOST` | Exact verified hostname, pinning against credential exfiltration |
| `DJYS_PREVIEW_DEPLOYMENT_VERIFIED` | Must be `true` after manually verifying project, READY state, Git source, Preview target, and intended branch in Vercel |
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

The output is deliberately boolean/status-code evidence with no response bodies, subject IDs, cookies, API keys or URLs. Failures exit nonzero. A pass requires owner and outsider identity proof, exact owner-role/subject proof, and the actual DJ YS application-level outsider denial. The harness explicitly rejects Vercel's `Protected by Vercel Authentication` JSON 401 marker. Do not mark release green just because the offline unit tests pass.

## Security and rollout

- Keep cookies and automation bypass credentials ephemeral and scoped; revoke after testing.
- Never point this test at an unverified URL or production alias. The source allowlist is `^dj-ys-sites-migration-[a-z0-9-]+-johnnyc\.vercel\.app$`; known production aliases are separately denied.
- Do not configure credentials in GitHub Actions until a secure approved secret-injection path and preview allowlist exist.
- This is an operator-run smoke tool: a future CI job must explicitly safeguard its runner environment and pinned host.
- PR #4 remains unmerged and production NO-GO until broader authenticated, Neon migration, provider, privacy and independent review gates are satisfied.
