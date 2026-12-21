import test from 'node:test';
import assert from 'node:assert/strict';
import { getTableName, isTable } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import * as neon from '../db/neon-schema.ts';

// Snapshot of the pre-migration application columns; additions are permitted.
const baselineColumns = {
  "attribution_touches": [
    "campaign",
    "content",
    "created_at",
    "id",
    "landing_page",
    "lead_id",
    "medium",
    "referrer",
    "source"
  ],
  "audit_events": [
    "action",
    "actor_email",
    "created_at",
    "data_json",
    "entity_id",
    "entity_type",
    "id"
  ],
  "automation_runs": [
    "automation_key",
    "completed_at",
    "created_at",
    "entity_id",
    "entity_type",
    "error",
    "id",
    "scheduled_at",
    "started_at",
    "status",
    "updated_at"
  ],
  "availability_blocks": [
    "created_at",
    "end_at",
    "external_id",
    "id",
    "reason",
    "source",
    "start_at",
    "status",
    "updated_at"
  ],
  "bookings": [
    "balance_due_cents",
    "client_group_id",
    "contract_status",
    "created_at",
    "deposit_amount_cents",
    "event_date",
    "event_id",
    "id",
    "lead_id",
    "package_id",
    "payment_status",
    "status",
    "total_amount_cents",
    "updated_at",
    "venue"
  ],
  "client_groups": [
    "created_at",
    "event_type",
    "id",
    "name",
    "primary_contact_id",
    "status",
    "updated_at"
  ],
  "contacts": [
    "city",
    "company",
    "contact_type",
    "created_at",
    "email",
    "first_name",
    "id",
    "last_name",
    "notes",
    "phone",
    "updated_at"
  ],
  "content_pages": [
    "body_json",
    "created_at",
    "id",
    "slug",
    "status",
    "title",
    "updated_at",
    "updated_by"
  ],
  "contracts": [
    "booking_id",
    "created_at",
    "document_key",
    "external_id",
    "id",
    "proposal_id",
    "provider",
    "sent_at",
    "signed_at",
    "signer_email",
    "signer_name",
    "status",
    "updated_at"
  ],
  "credentials": [
    "created_at",
    "credential_type",
    "evidence_reference",
    "evidence_status",
    "id",
    "name",
    "public_status",
    "relationship_label",
    "reviewed_at",
    "reviewed_by",
    "rights_status",
    "short_copy",
    "sort_order",
    "updated_at"
  ],
  "documents": [
    "booking_id",
    "created_at",
    "document_type",
    "id",
    "name",
    "object_key",
    "updated_at",
    "uploaded_by",
    "visibility"
  ],
  "events": [
    "booking_id",
    "created_at",
    "end_at",
    "external_calendar_id",
    "id",
    "kind",
    "lead_id",
    "location",
    "notes",
    "start_at",
    "status",
    "timezone",
    "title",
    "updated_at"
  ],
  "guest_list_entries": [
    "checked_in_at",
    "created_at",
    "email",
    "id",
    "name",
    "party_size",
    "phone",
    "show_id",
    "status",
    "updated_at"
  ],
  "integrations": [
    "config_json",
    "created_at",
    "key",
    "last_error",
    "last_sync_at",
    "provider",
    "status",
    "updated_at"
  ],
  "lead_notes": [
    "author_email",
    "body",
    "created_at",
    "id",
    "lead_id"
  ],
  "leads": [
    "budget_range",
    "city",
    "client_group_id",
    "contact_id",
    "created_at",
    "estimated_value",
    "event_date",
    "event_type",
    "guest_count",
    "id",
    "lost_reason",
    "message",
    "next_action_at",
    "owner_email",
    "priority",
    "source",
    "source_page",
    "stage",
    "submission_key",
    "updated_at",
    "venue"
  ],
  "messages": [
    "body",
    "booking_id",
    "created_at",
    "id",
    "read_at",
    "recipient_scope",
    "sender_email"
  ],
  "music_requests": [
    "artist",
    "booking_id",
    "created_at",
    "id",
    "moment",
    "notes",
    "request_type",
    "requested_by",
    "song",
    "status",
    "updated_at"
  ],
  "packages": [
    "active",
    "audience",
    "base_amount_cents",
    "created_at",
    "description",
    "id",
    "name",
    "sort_order",
    "updated_at"
  ],
  "payment_schedules": [
    "amount_cents",
    "booking_id",
    "created_at",
    "due_at",
    "id",
    "label",
    "paid_at",
    "status",
    "stripe_session_id",
    "updated_at"
  ],
  "portal_memberships": [
    "accepted_at",
    "client_group_id",
    "created_at",
    "email",
    "id",
    "invited_at",
    "role",
    "status",
    "updated_at"
  ],
  "proposal_items": [
    "description",
    "id",
    "label",
    "proposal_id",
    "quantity",
    "sort_order",
    "unit_amount_cents"
  ],
  "proposals": [
    "accepted_at",
    "booking_id",
    "created_at",
    "expires_at",
    "id",
    "lead_id",
    "package_id",
    "public_token",
    "sent_at",
    "status",
    "total_amount_cents",
    "updated_at",
    "version",
    "viewed_at"
  ],
  "questionnaire_responses": [
    "booking_id",
    "created_at",
    "id",
    "response_json",
    "status",
    "submitted_at",
    "updated_at",
    "version"
  ],
  "rate_limits": [
    "count",
    "key",
    "updated_at",
    "window_start"
  ],
  "schema_version": [
    "key",
    "value"
  ],
  "settings": [
    "created_at",
    "key",
    "updated_at",
    "updated_by",
    "value_json"
  ],
  "shows": [
    "created_at",
    "ends_at",
    "event_type",
    "guest_list_capacity",
    "guest_list_enabled",
    "id",
    "starts_at",
    "status",
    "ticket_url",
    "title",
    "updated_at",
    "venue"
  ],
  "staff_members": [
    "active",
    "created_at",
    "display_name",
    "email",
    "role",
    "updated_at"
  ],
  "tasks": [
    "assignee_email",
    "booking_id",
    "created_at",
    "description",
    "due_at",
    "id",
    "lead_id",
    "priority",
    "status",
    "title",
    "updated_at"
  ],
  "timeline_items": [
    "booking_id",
    "category",
    "created_at",
    "duration_minutes",
    "id",
    "notes",
    "owner",
    "sort_order",
    "start_at",
    "status",
    "title",
    "updated_at"
  ],
  "vendors": [
    "booking_id",
    "company",
    "contact_name",
    "created_at",
    "email",
    "id",
    "notes",
    "phone",
    "updated_at",
    "vendor_type"
  ]
};
const expectedTables = [
  "attribution_touches",
  "audit_events",
  "automation_runs",
  "availability_blocks",
  "bookings",
  "client_groups",
  "contacts",
  "content_pages",
  "contracts",
  "conversion_events",
  "credentials",
  "documents",
  "eve_session_owners",
  "events",
  "guest_list_entries",
  "integrations",
  "lead_notes",
  "leads",
  "messages",
  "music_requests",
  "packages",
  "payment_schedules",
  "portal_memberships",
  "proposal_items",
  "proposals",
  "questionnaire_responses",
  "rate_limits",
  "schema_version",
  "settings",
  "shows",
  "site_editor_documents",
  "site_editor_history",
  "staff_members",
  "tasks",
  "timeline_items",
  "vendors"
];
const tables = Object.fromEntries(Object.values(neon).filter(isTable).map(table => [getTableName(table), table]));

test('all 36 named PostgreSQL tables exist', () => {
  assert.equal(expectedTables.length, 36);
  assert.deepEqual(Object.keys(tables).sort(), expectedTables);
});
test('every pre-migration table and column is retained', () => {
  for (const [tableName, names] of Object.entries(baselineColumns)) {
    assert.ok(tables[tableName], `missing ${tableName}`);
    const columns = new Set(getTableConfig(tables[tableName]).columns.map(column => column.name));
    for (const name of names) assert.ok(columns.has(name), `${tableName}.${name} omitted`);
  }
});
test('identity, ownership, idempotency and site editor keys are present', () => {
  const columns = name => new Set(getTableConfig(tables[name]).columns.map(column => column.name));
  for (const name of ['staff_members', 'portal_memberships']) assert.ok(columns(name).has('clerk_user_id'));
  for (const name of ['channel', 'session_id', 'principal_id']) assert.ok(columns('eve_session_owners').has(name), name);
  assert.ok(columns('site_editor_documents').has('key'));
  assert.ok(columns('site_editor_history').has('id'));
  assert.ok(columns('site_editor_history').has('key'));
  assert.ok(getTableConfig(tables.portal_memberships).indexes.some(i => i.config.name === 'portal_group_clerk_subject_unique'));
  assert.ok(getTableConfig(tables.audit_events).indexes.some(i => i.config.name === 'audit_command_retry_unique'));
});
test('Neon driver fails closed when DATABASE_URL is unconfigured', async () => {
  const { getNeonDb } = await import('../db/neon.ts');
  const existing = process.env.DATABASE_URL; delete process.env.DATABASE_URL;
  try { assert.throws(() => getNeonDb(), /DATABASE_URL.*not configured/); }
  finally { if (existing !== undefined) process.env.DATABASE_URL = existing; }
});
