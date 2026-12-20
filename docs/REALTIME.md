# Live inquiries

`/admin/realtime` provides a read-only sales view. Inquiry writes use the normal Next.js server handlers and Drizzle transactions. Realtime is optional and does not accept writes from the browser.

## Subscription lifecycle

1. `LiveInquiries` posts to `/api/admin/live-inquiries`. The handler verifies the current Clerk-backed admin and `snapshot.sales`. A missing session returns 401, insufficient capability returns 403 and unavailable configuration returns 503. Responses use `private, no-store` and vary by cookie.
2. `lib/neon-realtime.ts` requires a server-only `NEON_REALTIME_SECRET` and an HTTPS `NEON_REALTIME_URL` under `.neon.tech`. Configure both for the same isolated Neon branch as the application. The database name is `neondb`.
3. The server seals a fixed projection of `id`, `event_type`, `event_date`, `stage`, `priority` and `created_at` from `leads`, ordered by descending ID and limited to 50 records. The response contains a sealed query and WSS endpoint. Keep the seal out of logs.
4. `@neon/realtime-react` subscribes using `useLiveQuery`. Renewal passes through the same authorization endpoint. Search, sorting and selection are local to the authorized rows.

## Verification

Check 401 and 403 with isolated test identities. With authorized sales access, verify that a test inquiry appears once, that the limit remains 50 and that loss of permission prevents renewal. If the subscription fails, treat displayed rows as potentially stale. Check the endpoint, branch pairing and sales capability before retrying. Unit tests cannot establish live WSS connectivity.
