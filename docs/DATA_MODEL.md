# Neon data model

`db/neon-schema.ts` defines 35 PostgreSQL tables. Drizzle uses the lazy Postgres.js client in `db/neon.ts` with `prepare: false` for transaction pooling. Review generated SQL in `drizzle/neon/` and test migrations on a separate Neon branch. Keep migration history and the Drizzle journal together.

| Domain | Tables | Relationship or constraint |
| --- | --- | --- |
| Access | `staff_members`, `portal_memberships` | Staff subjects are unique. Portal subjects are scoped to a client group. Both use `clerk_user_id`. |
| Customer records | `contacts`, `client_groups`, `leads`, `lead_notes`, `attribution_touches` | An inquiry connects a contact and group with a lead, source and follow-up work. |
| Scheduling | `events`, `bookings`, `availability_blocks`, `tasks` | Keep business dates in America/Chicago. An inquiry alone does not secure a booking. |
| Commercial | `packages`, `proposals`, `proposal_items`, `contracts`, `payment_schedules` | Derive proposal line values on the server. Use integer cents for proposal totals. |
| Planning | `questionnaire_responses`, `timeline_items`, `music_requests`, `vendors`, `messages`, `documents` | Scope reads and writes to authorized bookings. Document records hold keys and visibility for private objects. |
| Shows | `shows`, `guest_list_entries` | Guest registrations are associated with an individual show. |
| Publishing | `content_pages`, `credentials`, `site_editor_documents`, `site_editor_history` | Keep current editorial state, provenance and change history distinct. |
| Operations | `settings`, `integrations`, `automation_runs`, `schema_version` | Track configuration, integration state, execution history and schema readiness. |
| Enforcement | `rate_limits`, `audit_events`, `eve_session_owners` | Keep rate windows, command traces and channel ownership on the server. |

## Retries and identity

`audit_command_retry_unique` indexes actor email, action and the textual `submissionKey` in audit JSON when the key is a string. Record a command and its audit in one transaction. Retain the submission key when retrying a request. This deduplication key never grants access.

`eve_session_owners` uses `session_id` as its primary key and stores the channel and principal. A session cannot be resumed under a different principal. See [security](SECURITY_AND_PRIVACY.md) and [Eve](EVE_AGENTS.md).
