// Frozen name-only contract from ee395061a, independent of the current schema.
// The compatibility suite compares the original 32 tables and every column.
import { pgTable, text } from 'drizzle-orm/pg-core';

function baseline(name, columns) {
  return pgTable(name, Object.fromEntries(columns.split(' ').map(column => [column, text(column)])));
}

export const attributionTouches = baseline('attribution_touches', 'id lead_id source medium campaign content landing_page referrer created_at');
export const auditEvents = baseline('audit_events', 'id actor_email action entity_type entity_id data_json created_at');
export const automationRuns = baseline('automation_runs', 'id automation_key status entity_type entity_id scheduled_at started_at completed_at error created_at updated_at');
export const availabilityBlocks = baseline('availability_blocks', 'id start_at end_at reason source external_id status created_at updated_at');
export const bookings = baseline('bookings', 'id lead_id client_group_id event_id package_id status contract_status payment_status total_amount_cents deposit_amount_cents balance_due_cents event_date venue created_at updated_at');
export const clientGroups = baseline('client_groups', 'id name primary_contact_id event_type status created_at updated_at');
export const contacts = baseline('contacts', 'id first_name last_name email phone contact_type company city notes created_at updated_at');
export const contentPages = baseline('content_pages', 'id slug title status body_json updated_by created_at updated_at');
export const contracts = baseline('contracts', 'id booking_id proposal_id provider external_id status signer_name signer_email sent_at signed_at document_key created_at updated_at');
export const credentials = baseline('credentials', 'id name credential_type relationship_label short_copy evidence_reference evidence_status rights_status public_status sort_order reviewed_by reviewed_at created_at updated_at');
export const documents = baseline('documents', 'id booking_id document_type name object_key visibility uploaded_by created_at updated_at');
export const events = baseline('events', 'id kind title start_at end_at timezone location status lead_id booking_id external_calendar_id notes created_at updated_at');
export const guestListEntries = baseline('guest_list_entries', 'id show_id name email phone party_size status checked_in_at created_at updated_at');
export const integrations = baseline('integrations', 'key provider status config_json last_sync_at last_error created_at updated_at');
export const leadNotes = baseline('lead_notes', 'id lead_id author_email body created_at');
export const leads = baseline('leads', 'id contact_id client_group_id event_type event_date venue city guest_count budget_range message source source_page submission_key stage priority estimated_value owner_email next_action_at lost_reason created_at updated_at');
export const messages = baseline('messages', 'id booking_id sender_email recipient_scope body read_at created_at');
export const musicRequests = baseline('music_requests', 'id booking_id song artist request_type moment requested_by notes status created_at updated_at');
export const packages = baseline('packages', 'id name audience description base_amount_cents active sort_order created_at updated_at');
export const paymentSchedules = baseline('payment_schedules', 'id booking_id label amount_cents due_at status stripe_session_id paid_at created_at updated_at');
export const portalMemberships = baseline('portal_memberships', 'id client_group_id email role status invited_at accepted_at created_at updated_at');
export const proposalItems = baseline('proposal_items', 'id proposal_id label description quantity unit_amount_cents sort_order');
export const proposals = baseline('proposals', 'id lead_id booking_id package_id version status total_amount_cents expires_at public_token viewed_at sent_at accepted_at created_at updated_at');
export const questionnaireResponses = baseline('questionnaire_responses', 'id booking_id version status response_json submitted_at created_at updated_at');
export const rateLimits = baseline('rate_limits', 'key window_start count updated_at');
export const schemaVersion = baseline('schema_version', 'key value');
export const settings = baseline('settings', 'key value_json updated_by created_at updated_at');
export const shows = baseline('shows', 'id title venue starts_at ends_at event_type ticket_url guest_list_enabled guest_list_capacity status created_at updated_at');
export const staffMembers = baseline('staff_members', 'email display_name role active created_at updated_at');
export const tasks = baseline('tasks', 'id title description status priority due_at assignee_email lead_id booking_id created_at updated_at');
export const timelineItems = baseline('timeline_items', 'id booking_id title category start_at duration_minutes owner notes status sort_order created_at updated_at');
export const vendors = baseline('vendors', 'id booking_id vendor_type company contact_name email phone notes created_at updated_at');
