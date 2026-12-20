# Security and privacy

## Access boundaries

Clerk middleware in `proxy.ts` supplies session context. Server handlers resolve `auth()` and verified identity before authorizing a request. The compatibility helper in `app/chatgpt-auth.ts` uses Clerk. Never accept identity from a request header, form field or email alone.

- The bootstrap owner must match `DJYS_BOOTSTRAP_OWNER_SUBJECT`. Additional staff require an active record with the same Clerk subject and verified email. Check the capability for each operation.
- An invited portal member can claim a matching invitation atomically. Subsequent access is subject-bound and limited to the correct client group and booking. Reject revoked or mismatched memberships.
- Exclude prices, totals, payment schedules, payment and signing links, contracts and invoices from planner and non-finance responses. Apply filtering before serialization, including exports and file downloads.

## Public inputs and external services

Validate payloads and use Neon rate windows. `lib/neon-public-limit.ts` derives a salted fingerprint from the client address and user agent, scoped by namespace and window. A missing or short `RATE_LIMIT_SALT` fails closed. Use at least 32 characters. Respect HTTP 429 and `Retry-After`. Keep submission keys stable across retries.

Limit Firecrawl to business discovery and strip personal contact details. The Rooms endpoint accepts same-origin, bounded JSON. Validate both the recommendation and the fixed `@json-render` component and action catalog. Do not send contact information to the classifier. See [Rooms](ROOMS-DECISION-ASSIST.md).

## Private data

Authorize server-sealed queries and renewals for [Realtime](REALTIME.md). Scope [Eve](EVE_AGENTS.md) tokens and session ownership per channel and user. Validate webhooks before changing any record. Never store raw card data.

Use [private storage](R2-STORAGE.md) with bucket-scoped credentials and HTTPS. Check visibility before fetching a file and stream it with `private, no-store`. Keep object URLs, tokens, query seals, personal data and provider secrets out of logs and browser bundles. Record sanitized status codes and request identifiers during incident response.
