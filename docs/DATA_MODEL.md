# PostgreSQL data model

`db/neon-schema.ts` is the schema source; SQL migrations live in `drizzle/neon/`. The driver in `db/neon.ts` uses a pooled PostgreSQL connection with `prepare: false`. The schema has 35 tables:

## Identity and clients

`staff_members`, `contacts`, `client_groups`, `portal_memberships`.

## Sales and events

`leads`, `lead_notes`, `attribution_touches`, `events`, `availability_blocks`, `tasks`, `packages`, `bookings`, `proposals`, `proposal_items`, `contracts`, `payment_schedules`.

## Planning

`questionnaire_responses`, `timeline_items`, `music_requests`, `vendors`, `messages`, `documents`.

## Live and content

`shows`, `guest_list_entries`, `credentials`, `content_pages`, `site_editor_documents`, `site_editor_history`.

## Operations and security

`automation_runs`, `integrations`, `settings`, `audit_events`, `rate_limits`, `schema_version`, `eve_session_owners`.

`staff_members.clerk_user_id` and `portal_memberships.clerk_user_id` bind access to the provider subject. The first invite claim and its audit are transactional. `eve_session_owners` binds durable sessions to channel and principal. `site_editor_documents` holds current structured drafts and published copy; `site_editor_history` records versions. The `audit_command_retry_unique` partial unique index protects command retries. Domain mutation and audit must share a PostgreSQL transaction. Review migrations against an isolated branch before applying them.
