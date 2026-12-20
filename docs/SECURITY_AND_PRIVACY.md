# Security and privacy

Clerk `proxy.ts` establishes session context; server `auth()` and `currentUser()` resolve a verified identity. `DJYS_BOOTSTRAP_OWNER_SUBJECT` must match the immutable owner subject. Staff membership requires an active `staff_members.clerk_user_id` and matching verified email. Invited portal memberships bind their subject atomically. Do not grant access from user-supplied email headers.

Capabilities are checked near data and commands. Non-finance staff and the planner portal role must not receive totals, payment/signing links or financial documents. Mutation audit rows and submission-key replay protection belong in the same transaction as the change. Salted Neon rate limits guard public endpoints. Scheduling uses `America/Chicago`.

Private documents and brand assets use server-side S3 HTTPS and remain private; authorize membership, role and visibility before streaming with `private, no-store`. Do not expose a public bucket URL. Firecrawl queries reject email addresses and URLs so private CRM details are not sent to the search provider. Realtime SQL is server-sealed and read-only. The booking `@json-render` catalog accepts only defined components and actions, not arbitrary model URLs. Eve sessions are bound to channel and principal, and sensitive tools require approval.

Keep secrets in environment-specific secret storage. Unit and PGlite tests do not replace authenticated multi-user browser, provider, and authorization checks.
