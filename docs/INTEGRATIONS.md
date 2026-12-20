# Integration map

Configure each target separately in Vercel Environment Variables. Pair Preview with an isolated Neon branch, development Clerk instance, private test storage and test providers. Do not reuse Production credentials. The application initializes services lazily.

| Service | Purpose | Verification boundary |
| --- | --- | --- |
| Clerk | Session, verified email and subject | Check signed-out denial, subject mismatch and revocation |
| Neon PostgreSQL 18 | Pooled `DATABASE_URL` for server-side Drizzle | Verify migrations and schema health on the designated branch |
| [Neon Realtime](REALTIME.md) | Bounded live sales projection | Authenticate, renew and check revocation |
| [Cloudflare R2](R2-STORAGE.md) | `DJYS_STORAGE_PROVIDER=r2` via `@aws-sdk/client-s3` and `forcePathStyle: true` | Check a private object and denied access using separate test identities |
| Resend and calendar | Optional inquiry notification and scheduling webhook | Validate delivery separately from persistence |
| Stripe and contract provider | Signed payment events and authenticated contract events | Use test events to check rejection and replay handling |
| Firecrawl | Staff and operations-agent business research | Confirm capability, rate limit and personal data filtering |
| Rooms decisions | Optional SubQ classification of fixed choices | Manual booking must work without a model |
| [Vercel Eve and OmniRoute](EVE_AGENTS.md) | Separate visitor and staff assistants | Compile allowlists, then separately authorize live checks |

The private asset inventory and uploads use `/api/admin/assets`. A successful configuration check alone does not establish delivery, data visibility or end-to-end integration.
