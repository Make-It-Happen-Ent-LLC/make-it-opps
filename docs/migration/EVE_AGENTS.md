# DJ YS Eve — runnable dual-agent implementation

Implementation date: **2026-11-04**. This is migration-branch code, not a production cutover.

## Framework and topology (verified using Context7)

Eve is the [Vercel filesystem-first durable agent framework](https://github.com/vercel/eve). The official Next.js adapter is `withEve` from `eve/next`. With named agents in `agents/<name>/`, it mounts `/eve/customer/v1/*` and `/eve/operations/v1/*` as **separate runtime services**. With `DJYS_EVE_ENABLED=true`, `next build` was verified to emit `.vercel/output/config.json` services `eve-customer` and `eve-operations`; `eve build` also compiles both agents. Vercel project's Node.js version is 26.x, meeting Eve's Node >=24 requirement.

Sources:
- [Next.js Eve integration](https://github.com/vercel/eve/blob/main/docs/guides/frontend/nextjs.mdx)
- [Typed tool definitions and approvals](https://github.com/vercel/eve/blob/main/docs/tools/overview.mdx)
- [Auth and route protection](https://github.com/vercel/eve/blob/main/docs/guides/auth-and-route-protection.md)
- [Multi-tenant authentication](https://github.com/vercel/eve/blob/main/docs/patterns/multi-tenant-auth.md)
- [React agent hook](https://github.com/vercel/eve/blob/main/docs/guides/frontend/nextjs.mdx)

## Two agents, intentionally isolated

**Customer Eve**: `agents/customer`, public concierge. Authorized bearer token audience `djys-eve-customer` (anonymous browser gets a stable, short-lived signed visitor token from `POST /api/eve/customer-token`). Tools:
- `browse_packages`: read active public packages and baseline prices
- `check_event_window`: evaluate recorded booking conflicts without disclosing customer identities or promising availability
- `submit_inquiry`: **always approval-gated**, rate-limited, persists contact, lead, attribution, audit and follow-up task into Neon; does not reserve a date or guarantee price

**Back-office Eve**: `agents/operations`, signed-in Clerk staff only. Short-lived token from `POST /api/eve/operations-token` after a verified Clerk admin check. Eve's channel rechecks a subject-bound active staff record for each request; tools independently verify `ctx.session.auth.current` and current staff capabilities:
- `list_leads`: read sales summary
- `create_followup_task`: commit actual CRM task with atomic audit, `task.write` capability
- `draft_proposal`: **always approval-gated**, commits draft using the trusted package pricing and auditable command handler; no sending or acceptance

No generic Shell, filesystem read/write, Web fetch/search, or default agents/tools: each agent explicitly sets **`defaultTools:false`**. The compiled Eve manifest confirms **only its three authored tools**. `tool:false` prevents root-copy delegation; `uploadPolicy:"disabled"` prevents unsolicited attachment ingestion. Agents are not connected to any other company's services or data.

## Transport and authorization

`lib/eve-tokens.ts` issues HS256 JWTs with exact issuer, channel-specific audience, expiry, and principal ID. The server-only signing secret must be >=32 chars. Customer tokens are 30-minute, operations tokens 10-minute. Both issuance endpoints require same-origin POST and have no-store responses. The public endpoint also enforces salted Neon-backed rate limiting. Client uses `eve/react` `useEveAgent` and renews tokens through the Next.js origin, never from local storage.

`lib/eve-access.ts` re-evaluates identity and required capability for **every tool** using the actual Neon staff membership and bootstrap owner subject. Caller claims passed by the model are never treated as identity. Anonymous visitors cannot access staff tools. Eve's native durable approval interactions are rendered by `EveChatPanel`, which uses `eve.respond([{interactionId,optionId}])` to approve/deny.

**Known session boundary to review before enabling**: Eve's official docs explicitly state route authentication does **not** automatically enforce ownership of existing durable session IDs. The current channel verifies the signed current caller and staff membership; tools reject a current principal that differs from the session initiator, but a dedicated per-principal **session read/stream ownership ACL** has not yet been independently demonstrated. Do **not** enable these public `/eve/*` routes for external users until that is closed and adversarially tested.

## Deployment controls / no surprise spend

`next.config.ts` calls `withEve` **only if** `DJYS_EVE_ENABLED=true`. The flag is currently not set in Vercel Preview, and both UI pages display a disabled status. No model tokens or provider charges are triggered while disabled.

Before allowing a preview pilot, configure:
- `DJYS_EVE_SESSION_SECRET`: randomly generated sensitive server secret
- `DJYS_EVE_ENABLED=true`: explicitly authorized Preview environment only, after authentication/session-ACL review
- an authorized Eve/Vercel AI Gateway model route, budget, and usage monitoring (agents currently specify `openai/gpt-5.5`; the model must be accessible in that deployment)
- `DATABASE_URL` for the dedicated DJ YS Neon project
- `RATE_LIMIT_SALT` for anonymous customer session issuance
- valid Clerk app keys and `DJYS_BOOTSTRAP_OWNER_SUBJECT` for the actual owner
- verified independent review of the session authorization boundaries and robust tool-call auditing

No database schema changes were required to compile the dual agents. The private S3 and payment provider gaps documented in `BACKEND_E2E_STATUS.md` are **separate** from agent compilation; these two agents do not receive corresponding tools until provider integrations are verified.

## Verify

```bash
npm run verify:next
DJYS_EVE_ENABLED=true npx eve info --agent customer
DJYS_EVE_ENABLED=true npx eve info --agent operations
DJYS_EVE_ENABLED=true npx eve build
DJYS_EVE_ENABLED=true npm run build
```

Inspect both compiled manifests: `agents/*/.eve/compile/compiled-agent-manifest.json` must list exactly the three allowed tools above. No default shell/filesystem/network tools may be callable.

**Not yet verified:** authenticated browser sign-in, fully resumed streaming sessions, end-to-end approvals through the real client, actual provider inference, customer-to-staff session isolation, live tool execution against Preview Neon, concurrency for approval/resume, model usage budgets, abuse/spam controls, and external payment/email/contract integrations. No production deployment or merge is authorized on this evidence alone.

## Embedded launcher (same-day buyer preview)

`app/components/eve/EveLauncher.tsx` is mounted on the public home and service pages and inside authenticated `/admin` as a staff-only companion. It displays the existing durable Eve chat client **only** when `DJYS_EVE_ENABLED=true`. While disabled, the widget states the actual unavailable status and links to the functional booking form or authorized Command Center. Source route: `app/page.tsx`, `app/[...slug]/page.tsx`, `app/admin/page.tsx`. Browser checks cover the public launcher; staff session and model execution remain unverified and held.

## Embedded launcher (same-day buyer preview)

`app/components/eve/EveLauncher.tsx` is mounted on the public home and service pages and inside authenticated `/admin` as a staff-only companion. It displays the existing durable Eve chat client **only** when `DJYS_EVE_ENABLED=true`. While disabled, the widget states the actual unavailable status and links to the functional booking form or authorized Command Center. Source route: `app/page.tsx`, `app/[...slug]/page.tsx`, `app/admin/page.tsx`. Browser checks cover the public launcher; staff session and model execution remain unverified and held.

## OmniRoute model provider (2026-11-04)

Both named Eve agents now use the [official Eve direct-provider pattern](https://github.com/vercel/eve/blob/main/docs/agent-config.md) with `@ai-sdk/openai-compatible` and the existing Eve/Next.js chat template conventions ([official Eve Chat Template](https://github.com/vercel/eve-examples/tree/main/eve-chat-template)). The agent configuration calls `resolveOmniRouteConfig()` and `createOmniRouteModel()` from `lib/omniroute-model.ts`. **No AI Gateway or other model fallback is configured.** All credentials are server-side. A missing endpoint, key, or model ID fails closed at runtime; Eve compilation alone does not test model connectivity; the model requires a routable HTTPS OpenAI-compatible `/v1` endpoint. No local/Tailscale-only URL is valid for hosted Vercel. Direct loopback is permitted only when `NODE_ENV=development` and `DJYS_OMNI_LOCAL_DEV=true` are explicitly set.

The deployed model must support native function calls: the back-office agent needs them to invoke audited tools. `npm run preflight:omniroute` runs two actual low-token requests: a non-streaming completion and a forced `lookup_services` function call. The command fails on connection errors, rejected credentials, unsupported function calling, and malformed provider replies. It is **not** a mock and is not part of the offline test suite; run it against the real OmniRoute service *before* enabling the agents. `tests/omniroute-preflight.test.mjs` uses stubbed responses only to verify the preflight logic. There are no paid provider calls in CI.

The agents have explicit per-session usage ceilings (customer 50,000 new input tokens / 8,000 output tokens; operations 100,000 / 16,000) and short inactivity timeouts. Eve's limits are per-session, not a substitute for organization-wide provider budgets, rate limits, and abuse prevention. Do not infer a cost ceiling from token limits when the model gateway omits pricing.

### Durable conversation owner ACL

`lib/eve-session-ownership.ts` and `drizzle/neon/0001_eve_session_owners.sql` add a strict `(session_id, channel, principal_id)` ownership table. Both channel authenticators enforce ownership when accessing existing Eve session IDs, including GET streams and approval/continuation requests. The `session.started` Eve event claims the verified initiator, and existing-session `onMessage` rechecks it. A visitor token and a staff token cannot read or resume each other's conversations, even with a valid JWT. Preview-only Neon schema is installed and checked. The implementation has PGlite isolation tests and Eve compilation tests; an adversarial *real-browser, multi-principal* streaming/approval test remains a release requirement.

### Preview activation requirements — still held

1. Give the **DJ YS Vercel Preview environment only** these sensitive server values, verified for this exact repository/branch: `OMNIROUTE_BASE_URL`, `OMNIROUTE_API_KEY`, `OMNIROUTE_MODEL` and optionally `OMNIROUTE_CONTEXT_TOKENS`. The base URL must be a reachable HTTPS OpenAI-compatible `/v1` endpoint whose origin is under the user's control. No values may be committed, printed, or placed in `NEXT_PUBLIC_*` variables.
2. Establish a secure path from Vercel to the existing OmniRoute instance. OmniRoute currently resides on the user's PC, and the connected remote desktop device was unavailable during this implementation; the URL/key/model are not currently in the Preview env. Do not expose unauthenticated AI routes to the public Internet.
3. Run `npm run preflight:omniroute` with real server credentials and verify both completion and forced function calls; separately enforce gateway-level budgets and quotas.
4. With valid provider settings, build with `DJYS_EVE_ENABLED=true` and deploy Preview only. Re-test `/eve/customer/v1/*`, `/eve/operations/v1/*` with two separate verified principals, including unauthorized GET streams, resumes, replays, approved/denied drafts and every tool permission. Do not approve the same paid/contract action multiple times.
5. Enable the customer and staff widget only after live inference, approved Neon tool writes, real Clerk session ownership and rate/abuse limits pass. Keep Sites production and the current functional booking form intact until independent promotion approval.

**This is an implemented integration, not a claim that OmniRoute is reachable or that chat is live.** A correct build with compile-only placeholders cannot substitute for real provider and multi-user browser tests.
