# Private asset archive

Rights-review assets in `private-assets/archive/` are excluded from Git and the public bundle. Restore the supplied archive there only when needed, preserving filenames and rights records. Do not copy unapproved material into `public/`.

Configure private R2 S3 HTTPS or Neon Object Storage using the environment-specific values in [R2 storage](../docs/R2-STORAGE.md). An authorized owner can upload permitted assets via `/api/admin/assets`; the server validates the name, content type and size. Verify inventory and authorized and unauthorized downloads against the intended environment. Keep buckets private and never put credentials in the repository.
