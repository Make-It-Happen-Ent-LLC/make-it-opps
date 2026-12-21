# Eve agents and OmniRoute

`DJYS_EVE_ENABLED=true` enables the conditional `withEve` integration. Customer and operations agents have separate channels, short-lived tokens and durable session ownership in `eve_session_owners`. Existing-session reads, messages, approvals and streams require the matching principal and channel. Tools recheck relevant staff capabilities. Both agents set `defaultTools: false`, `tool: false` and `uploadPolicy: "disabled"`.

Customer tools: `browse_packages`, `check_event_window`, and `submit_inquiry`. Operations tools: `list_leads`, `create_followup_task`, `draft_proposal`, and `find_businesses`. `submit_inquiry` and `draft_proposal` always require approval. Inquiry and availability responses do not reserve a date or promise binding prices. Firecrawl searches are server-side and reject email and URL queries.

OmniRoute uses the configured HTTPS OpenAI-compatible `/v1` endpoint, API key and model through `@ai-sdk/openai-compatible`; no unrelated billing provider is a fallback. Configure `OMNIROUTE_BASE_URL`, `OMNIROUTE_API_KEY`, `OMNIROUTE_MODEL`, optional `OMNIROUTE_CONTEXT_TOKENS`, and `DJYS_EVE_SESSION_SECRET` in the intended server environment. Keep credentials private and set a provider budget.

`npm run verify:eve` compiles the actual agents and checks their tool manifests with placeholders. `npm run verify:omniroute` makes real model discovery, completion, tool and streaming requests and needs valid credentials. Neither substitutes for authenticated browser tests of separate principals, session resumption, approvals, live tool execution, rate limiting and revocation. Enable a deployed agent only after those checks pass in the intended environment.
