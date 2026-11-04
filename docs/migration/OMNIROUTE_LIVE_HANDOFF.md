# DJ YS Eve × OmniRoute — activation handoff

Status (2026-11-04): **provider adapter committed; agent inference held**.
Target: `migration/native-nextjs-foundation` / PR #4. Do not merge/cut over from original DJ YS Sites v43.

## Existing assets already verified

- Named Eve `customer` and `operations` agents use the real
  `lib/omniroute-model.ts` adapter with `@ai-sdk/openai-compatible`.
  There is no fallback to AI Gateway or an unrelated model provider.
- Eve's typed tools, Clerk-bound roles, Neon lead/task/booking logic,
  and session owner table exist on the migration branch. The
  `eve_session_owners` Neon table was verified present.
- `DJYS_EVE_ENABLED` is **not set** in DJ YS Vercel Preview. A secret
  `DJYS_EVE_SESSION_SECRET` is already present. The public and back-office
  launchers must remain in safe fallback mode until the steps below pass.
- A separate existing **omniroute-mcp** Vercel production project has
  `OMNIROUTE_BASE_URL` and `OMNIROUTE_API_KEY` as sensitive variables.
  Its deployed source references the Tailscale Funnel hostname
  `grok-bot.taildf3a4b.ts.net`; this is only an earlier source default,
  **not proof of the active upstream**. The connected Vercel API returns
  sensitive values as non-decryptable, so those keys have not been copied.
  Its `/api/chat` accepts `model` and `prompt` and its `/api/models`
  is an authenticated REST/MCP wrapper, **not** the complete OpenAI
  `/v1/chat/completions` contract with tool calls and streaming that Eve
  needs. Do not point DJ YS Eve at that wrapper.
- The connected Windows Desktop Commander device was offline when checked.
  No verified reachable OmniRoute HTTPS `/v1` model endpoint or dedicated
  service key is available in DJ YS Preview.

## Source of truth: official Eve template patterns

- https://github.com/vercel/eve-examples/tree/main/eve-chat-template
- https://github.com/vercel/eve/blob/main/docs/agent-config.md
- https://github.com/vercel/eve/blob/main/docs/channels/eve.mdx

Keep the existing Clerk authentication/Neon schema instead of replacing it
with the sample template's identities. Keep each agent's
`defaultTools: false`, named tool allowlist, and user-approval gates.

## Preview-only environment variables

Enter server-only environment values in the Vercel DJ YS Preview project
(the migration branch), not in Git, URLs, browser storage, or `NEXT_PUBLIC_`:

- `OMNIROUTE_BASE_URL`: *actual reachable* authenticated HTTPS endpoint
  ending in `/v1`; not localhost, LAN, or Tailscale-only/private IP.
- `OMNIROUTE_API_KEY`: a separately scoped/rotatable OmniRoute API key
  authorized for DJ YS customer and staff inference; no dashboard/session
  administration rights.
- `OMNIROUTE_MODEL`: tested model ID that supports **required function tools
  and SSE streaming**, not an unverified `auto` alias.
- `OMNIROUTE_CONTEXT_TOKENS`: actual router model context allocation,
  between 8192 and 262144.
- Keep `DJYS_EVE_SESSION_SECRET` and the correct branch-scoped owner Clerk
  subject; do not rotate or grant ownership based on matching email domain.

## Required live checks before enablement

1. Confirm the HTTPS `/v1/models` endpoint responds from the same
   environment/network as the Vercel Eve runtime using the dedicated key.
2. Run `npm run verify:omniroute`. This calls model discovery, one small
   completion, one **required function call** with validated arguments,
   and an actual SSE streaming request. Nonzero exit means **do not enable**.
3. Run `npm run verify:next`, `npm run verify:eve` (with the Preview
   provider vars available at compilation), and
   `DJYS_EVE_ENABLED=true npm run build`.
4. From the **real protected Vercel Preview**, test two independent customer
   browsers and one Clerk staff account. Attempt cross-user GET stream,
   cancel, reset, and approval actions; all must deny without transcript data.
5. Test a real customer inquiry approval through Eve and verify Neon
   lead/task/attribution/audit. Verify an owner-authorized lead read,
   follow-up task, proposal approval, deny, session resume/reload, and
   removal/revocation access.
6. Confirm rate limits, timeout/outage handling, token caps, cost visibility,
   and an explicit disable switch. Do not publicly advertise live Eve until
   these pass.
7. Only then set `DJYS_EVE_ENABLED=true` for the designated **Preview**
   branch, redeploy, and repeat the protected browser tests. Production
   promotion is a separate approval gate.

### What current tests prove

- Existing unit/PGlite tests prove a large portion of the Neon command and
  subject-binding logic, not a live router-backed inference session.
- `tests/omniroute-wire-sse.test.mjs` mocks OmniRoute success/failures.
  `scripts/check-omniroute.mjs` is the real provider gate and is designed
  to print no secrets or response bodies.
- The most recent updated Vercel Preview build reached READY. This does
  **not** establish OmniRoute availability or validated live inference.

Keep the real booking form operational as the customer fallback until live
agents pass all required checks.
