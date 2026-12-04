# DJ YS private storage on Vercel

Set `DJYS_STORAGE_PROVIDER=r2` to enable the private Cloudflare adapter. The
default without that switch remains Neon object storage. Once R2 is selected,
a bad configuration fails rather than falling back to a different bucket.

| Bucket | Select with |
| --- | --- |
| Dedicated DJ YS media | `DJYS_R2_BUCKET=dj-ys-media` |
| Legacy DJ YS files | `DJYS_R2_BUCKET=dj-ys-files` or leave the variable unset |

Other names, including an explicitly empty value, are rejected. The Worker
`FILES` binding is unchanged. The selection is one bucket at a time: it does
not migrate objects or make existing keys available in the new bucket.

Set `DJYS_R2_ACCOUNT_ID` and the bucket-scoped `DJYS_R2_ACCESS_KEY_ID` /
`DJYS_R2_SECRET_ACCESS_KEY` in the corresponding Vercel environment, not in
the repository. Use `DJYS_R2_JURISDICTION` only for a jurisdiction-bound
bucket. For the dedicated bucket, scope credentials to `dj-ys-media` and
keep its public access disabled.

Post-deploy verification: check authenticated admin storage health, read a
known approved object through its authenticated application path, and verify
the same path denies an unauthorized browser. A healthy bucket check alone
does not prove that expected object keys are present.

## Public marketing media

The December 4 inventory contains 237 public media and social-sharing objects, including both newly supplied films and their individual frame-captured posters. The dedicated bucket remains private; the delivery Worker exposes only exact catalog paths. Canonical site URLs remain unchanged through Next.js rewrites. Keep source backups until the hosted Worker and preview have passed full checksum, byte-range, and browser playback verification. Do not expose private client documents or design-source originals through this route.

For video SEO, each new film has its own watch page, verified duration and dimensions, unique poster, canonical URL, and social metadata. Set DJYS_ARENA_VIDEO_FIRST_PUBLISHED_AT and DJYS_TCL_VIDEO_FIRST_PUBLISHED_AT only to independently confirmed first-publication timestamps (ISO 8601 with timezone). The app intentionally omits VideoObject and video sitemap entries before these dates are verified, and preview routes remain noindex. Confirm footage and audio publication rights before production promotion. Set PUBLIC_SITE_URL to the approved final domain; the verified Vercel alias is the temporary fallback, not an automatically chosen preview hostname.
