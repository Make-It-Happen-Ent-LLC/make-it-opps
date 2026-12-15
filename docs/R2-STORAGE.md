# Private Cloudflare R2 Storage on Vercel

`dj-ys-official` accesses Cloudflare R2 strictly over its S3-compatible HTTPS API from server-only Next.js modules (`lib/private-storage-config.ts` and `lib/neon-storage.ts`) using `@aws-sdk/client-s3` (`forcePathStyle: true`, `region: "auto"`). No Cloudflare Worker `FILES` bindings are used.

## Configuration

Set `DJYS_STORAGE_PROVIDER=r2` in Vercel Environment Variables (separate buckets and scoped tokens for Preview vs. Production):

| Variable | Requirement |
| --- | --- |
| `DJYS_STORAGE_PROVIDER` | `"r2"` (defaults to `"neon"` if unset) |
| `DJYS_R2_ACCOUNT_ID` | Exact 32-character hex Cloudflare account ID (`^[a-f0-9]{32}$`) |
| `DJYS_R2_ACCESS_KEY_ID` | Bucket-scoped R2 S3 API Access Key ID |
| `DJYS_R2_SECRET_ACCESS_KEY` | Bucket-scoped R2 S3 API Secret Access Key |
| `DJYS_R2_BUCKET` | `"dj-ys-media"` (dedicated vault) or `"dj-ys-files"` (legacy vault, default if unset) |
| `DJYS_R2_JURISDICTION` | Optional: `"us"`, `"eu"`, or `"fedramp"` |

When `DJYS_STORAGE_PROVIDER=r2` is selected, invalid or incomplete credentials fail closed immediately and never fall back to Neon Object Storage or another bucket. Keep public R2 bucket access (`r2.dev` and public custom domains) disabled at all times.

## Post-Deploy Verification
1. Sign in as an authorized staff user and check `GET /api/admin/health` (`checks.storage.status === "healthy"` with detail `"Cloudflare R2 responded to a private read-only check."`).
2. Verify an authorized document download (`/api/files/download?id=...`) or private brand asset (`/api/admin/assets/<name>`) streams with `cache-control: private, no-store`.
3. Confirm an unauthenticated browser request to the same URL returns `401`.
