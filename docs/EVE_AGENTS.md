# Eve agents and Vercel AI Gateway

`DJYS_EVE_ENABLED=true` enables the conditional `withEve` integration. Customer and operations agents have separate channels, short-lived tokens and durable session ownership in `eve_session_owners`. Existing-session reads, messages, approvals and streams require the matching principal and channel. Tools recheck relevant staff capabilities. Both agents set `defaultTools: false`, `tool: false` and `uploadPolicy: "disabled"`.

Customer tools: `browse_packages`, `check_event_window`, and `submit_inquiry`. Operations tools: `list_leads`, `create_followup_task`, `draft_proposal`, and `find_businesses`. `submit_inquiry` and `draft_proposal` always require approval. Inquiry and availability responses do not reserve a date or promise binding prices. Firecrawl searches are server-side and reject email and URL queries.

Both agents use the native AI Gateway model ID `google/gemini-2.5-flash-lite`. Vercel supplies project OIDC at runtime; no independent model API key or custom endpoint is required. Local authenticated development uses `vercel link` and `vercel env pull` against the intended isolated development environment. Keep `DJYS_EVE_ENABLED=false` until live usage and an explicit budget are authorized; `DJYS_EVE_SESSION_SECRET` is still required when enabled.

`npm run verify:eve` compiles the actual agents and checks their tool manifests without model requests. This does not substitute for authenticated browser tests of separate principals, session resumption, approvals, live tool execution, rate limiting and revocation. Enable a deployed agent only after those checks pass in the intended environment.
