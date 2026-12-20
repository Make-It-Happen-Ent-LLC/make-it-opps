# Private brand assets

Keep protected originals out of Git and `public/`. Maintain the inventory and rights records separately from file bytes. Use an isolated Neon branch and private bucket for Preview, with scoped Vercel Environment Variables as described in [R2 storage](../docs/R2-STORAGE.md).

Staff with `snapshot.content` can list the inventory through `GET /api/admin/assets`. Uploads require `staff.manage`. An authorized `POST /api/admin/assets` accepts an allowlisted `x-djys-asset-name`, its matching MIME type and a raw body with an exact, positive Content-Length of at most 15 MiB. The handler stores the object privately and logs the upload for internal review. An upload does not confer publishing rights.

Use `/api/admin/assets/[name]` for authorized reads. Never share bucket URLs or provider credentials. Booking documents follow the separate membership and visibility checks in `/api/files/download`.
