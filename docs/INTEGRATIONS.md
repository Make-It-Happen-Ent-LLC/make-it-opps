# Integrations

| Integration | Configuration and boundary |
| --- | --- |
| Clerk | Publishable and server keys; verified subject and email; owner subject in `DJYS_BOOTSTRAP_OWNER_SUBJECT` |
| Neon PostgreSQL | Pooled `DATABASE_URL` for the correct environment branch; TLS and `prepare: false` |
| Neon Realtime | Server-only `NEON_REALTIME_SECRET` and endpoint; see [Realtime](REALTIME.md) |
| Private storage | R2 S3 HTTPS or Neon Object Storage; see [R2 storage](R2-STORAGE.md) |
| Firecrawl | Server-only `FIRECRAWL_API_KEY`; validated public business queries, rate limited per staff subject |
| Eve and OmniRoute | Explicit flag, signed session secret and authorized server-only gateway credentials; see [Eve](EVE_AGENTS.md) |
| Resend | Optional outbound notification credentials; delivery is not implied by a successful inquiry write |
| Stripe and contracts | Verified server webhooks reconcile external systems; card data never enters this app |
| Calendar | Authorized ICS feed and optional write-through webhook |

Store values as environment-specific Vercel Environment Variables. Provision separate credentials and Neon branches for preview and production. Provider health and real delivery must be checked separately from local builds and mocks.
