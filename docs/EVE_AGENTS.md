# Eve agents

Two Vercel Eve services share a model adapter. Each agent disables default tools, delegation and uploads. `next.config.ts` enables `withEve` only when `DJYS_EVE_ENABLED=true`. Keep services disabled until their identity and provider checks pass.

| Channel | Tool | Contract |
| --- | --- | --- |
| Customer | `browse_packages` | Read public package options |
| Customer | `check_event_window` | Provide indicative timing guidance without reserving dates |
| Customer | `submit_inquiry` | Require explicit approval before creating a non-binding lead |
| Operations | `list_leads` | Read leads within staff capability |
| Operations | `create_followup_task` | Create an audited task for an authorized operator |
| Operations | `draft_proposal` | Require explicit approval and active package pricing for a draft |
| Operations | `find_businesses` | Run bounded Firecrawl business discovery with personal information filtered |

## Identity and isolation

`/api/eve/customer-token` issues a short-lived visitor token. `/api/eve/operations-token` requires authenticated staff. Tokens are signed with `DJYS_EVE_SESSION_SECRET` of at least 32 characters and are scoped to their channel. Use separate secrets per environment. The transports are `/eve/customer/v1/*` and `/eve/operations/v1/*`.

Channel handlers enforce durable ownership in `eve_session_owners`. A session ID binds to one channel and principal. Reject a mismatched caller on resume. `lib/eve-access.ts` checks the current principal against the initiator and revalidates staff permissions against Neon at tool execution. Never trust role claims supplied by the browser.

## OmniRoute and verification

Configure `OMNIROUTE_BASE_URL` as a clean HTTPS endpoint ending in `/v1`, `OMNIROUTE_API_KEY` and `OMNIROUTE_MODEL` on the server. Select a model with native tool calling and streaming. The OpenAI-compatible adapter lives in `lib/omniroute-model.ts`.

Run `npm run verify:eve` for the exact manifest allowlists. It uses placeholders and cannot certify live inference. Only with authorization for provider usage, run `npm run preflight:omniroute` and `npm run verify:omniroute` against an isolated endpoint. These can incur charges. Before activation, verify consent, refusal, revoked access, cross-session denial, reconnection and failure handling with synthetic data. Never copy browser tokens or model traffic into tickets.
