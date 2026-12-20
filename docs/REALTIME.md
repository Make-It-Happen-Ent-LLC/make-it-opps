# Neon Realtime

`/admin/realtime` displays a bounded latest-50 inquiry projection. `POST /api/admin/live-inquiries` authenticates the caller and checks the sales capability before sealing a fixed, deterministic, read-only query. Its primary key supports subscriptions. The browser receives a sealed query and Realtime endpoint, never the database URL, raw SQL, or `NEON_REALTIME_SECRET`.

Configure `NEON_REALTIME_URL` and server-only `NEON_REALTIME_SECRET` for the appropriate Neon branch and restrict origins to the actual deployment. The client renews the query for subscriptions. All writes remain in server-side PostgreSQL workflows; a live projection is not an authorization or mutation mechanism.

`tests/neon-realtime.test.mjs` tests query sealing and permission boundaries. Before production use, independently test the authenticated browser subscription, updates, reconnect, expired sessions and revoked access against the intended environment. A passing mock or compile is not proof of live delivery.
