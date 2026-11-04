# Data Model

## Identity and people

- `staff_members`: internal access roles and active state
- `contacts`: normalized people and organizations
- `client_groups`: couple, family, planner, venue, company, or agency unit
- `portal_memberships`: client, partner, parent, planner, and staff collaboration roles

## Sales and attribution

- `leads`
- `lead_notes`
- `attribution_touches`
- `tasks`

## Scheduling and delivery

- `events`
- `availability_blocks`
- `bookings`
- `packages`

## Commercial records

- `proposals`
- `proposal_items`
- `contracts`
- `payment_schedules`

## Client planning

- `questionnaire_responses`
- `timeline_items`
- `music_requests`
- `vendors`
- `messages`
- `documents`

## Live and audience operations

- `shows`
- `guest_list_entries`

## Content governance

- `credentials`
- `content_pages`

## Platform operations

- `automation_runs`
- `integrations`
- `settings`
- `audit_events`
- `rate_limits`
- `schema_version`

## Key invariants

- Inquiry `submission_key` is unique.
- Contact email is unique and normalized.
- Proposal public tokens are unique and totals remain server-owned.
- Guest-list email is unique per show.
- Portal membership is unique per client group and email.
- Credentials cannot publish unless evidence and rights states pass the server guard.
- Private document access is derived from staff identity or active portal membership, never from URL possession alone.
