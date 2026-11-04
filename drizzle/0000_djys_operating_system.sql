PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS staff_members (
  email TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'staff',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS staff_role_idx ON staff_members(role);

CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT,
  contact_type TEXT NOT NULL DEFAULT 'prospect',
  company TEXT,
  city TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS contacts_email_unique ON contacts(email);
CREATE INDEX IF NOT EXISTS contacts_type_idx ON contacts(contact_type);

CREATE TABLE IF NOT EXISTS client_groups (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  name TEXT NOT NULL,
  primary_contact_id INTEGER REFERENCES contacts(id),
  event_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'prospect',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS client_groups_status_idx ON client_groups(status);

CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  contact_id INTEGER REFERENCES contacts(id),
  client_group_id INTEGER REFERENCES client_groups(id),
  event_type TEXT NOT NULL,
  event_date TEXT,
  venue TEXT,
  city TEXT,
  guest_count INTEGER,
  budget_range TEXT,
  message TEXT,
  source TEXT NOT NULL DEFAULT 'website',
  source_page TEXT NOT NULL DEFAULT '/',
  submission_key TEXT,
  stage TEXT NOT NULL DEFAULT 'new',
  priority TEXT NOT NULL DEFAULT 'normal',
  estimated_value REAL,
  owner_email TEXT,
  next_action_at TEXT,
  lost_reason TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS leads_stage_idx ON leads(stage);
CREATE INDEX IF NOT EXISTS leads_event_date_idx ON leads(event_date);
CREATE INDEX IF NOT EXISTS leads_owner_idx ON leads(owner_email);
CREATE INDEX IF NOT EXISTS leads_contact_idx ON leads(contact_id);
CREATE UNIQUE INDEX IF NOT EXISTS leads_submission_key_unique ON leads(submission_key);

CREATE TABLE IF NOT EXISTS lead_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  lead_id INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  author_email TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS lead_notes_lead_idx ON lead_notes(lead_id);

CREATE TABLE IF NOT EXISTS attribution_touches (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  lead_id INTEGER REFERENCES leads(id) ON DELETE CASCADE,
  source TEXT,
  medium TEXT,
  campaign TEXT,
  content TEXT,
  landing_page TEXT,
  referrer TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS attribution_lead_idx ON attribution_touches(lead_id);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'America/Chicago',
  location TEXT,
  status TEXT NOT NULL DEFAULT 'tentative',
  lead_id INTEGER REFERENCES leads(id),
  booking_id INTEGER,
  external_calendar_id TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS events_start_idx ON events(start_at);
CREATE INDEX IF NOT EXISTS events_status_idx ON events(status);
CREATE INDEX IF NOT EXISTS events_lead_idx ON events(lead_id);

CREATE TABLE IF NOT EXISTS availability_blocks (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  reason TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'manual',
  external_id TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS availability_range_idx ON availability_blocks(start_at, end_at);

CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  priority TEXT NOT NULL DEFAULT 'normal',
  due_at TEXT,
  assignee_email TEXT,
  lead_id INTEGER REFERENCES leads(id),
  booking_id INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS tasks_status_idx ON tasks(status);
CREATE INDEX IF NOT EXISTS tasks_due_idx ON tasks(due_at);
CREATE INDEX IF NOT EXISTS tasks_lead_idx ON tasks(lead_id);

CREATE TABLE IF NOT EXISTS packages (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  name TEXT NOT NULL,
  audience TEXT NOT NULL,
  description TEXT NOT NULL,
  base_amount_cents INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS packages_audience_idx ON packages(audience, active);

CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  lead_id INTEGER REFERENCES leads(id),
  client_group_id INTEGER REFERENCES client_groups(id),
  event_id INTEGER REFERENCES events(id),
  package_id INTEGER REFERENCES packages(id),
  status TEXT NOT NULL DEFAULT 'planning',
  contract_status TEXT NOT NULL DEFAULT 'not_sent',
  payment_status TEXT NOT NULL DEFAULT 'not_started',
  total_amount_cents INTEGER NOT NULL DEFAULT 0,
  deposit_amount_cents INTEGER NOT NULL DEFAULT 0,
  balance_due_cents INTEGER NOT NULL DEFAULT 0,
  event_date TEXT NOT NULL,
  venue TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS bookings_status_idx ON bookings(status);
CREATE INDEX IF NOT EXISTS bookings_date_idx ON bookings(event_date);
CREATE INDEX IF NOT EXISTS bookings_client_group_idx ON bookings(client_group_id);

CREATE TABLE IF NOT EXISTS proposals (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  lead_id INTEGER REFERENCES leads(id),
  booking_id INTEGER REFERENCES bookings(id),
  package_id INTEGER REFERENCES packages(id),
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft',
  total_amount_cents INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT,
  public_token TEXT NOT NULL,
  viewed_at TEXT,
  sent_at TEXT,
  accepted_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS proposal_public_token_unique ON proposals(public_token);
CREATE INDEX IF NOT EXISTS proposals_status_idx ON proposals(status);
CREATE INDEX IF NOT EXISTS proposals_lead_idx ON proposals(lead_id);

CREATE TABLE IF NOT EXISTS proposal_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  proposal_id INTEGER NOT NULL REFERENCES proposals(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  description TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_amount_cents INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS proposal_items_proposal_idx ON proposal_items(proposal_id);

CREATE TABLE IF NOT EXISTS contracts (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  booking_id INTEGER REFERENCES bookings(id),
  proposal_id INTEGER REFERENCES proposals(id),
  provider TEXT NOT NULL DEFAULT 'unconfigured',
  external_id TEXT,
  status TEXT NOT NULL DEFAULT 'not_sent',
  signer_name TEXT,
  signer_email TEXT,
  sent_at TEXT,
  signed_at TEXT,
  document_key TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS contracts_booking_idx ON contracts(booking_id);

CREATE TABLE IF NOT EXISTS payment_schedules (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  due_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  stripe_session_id TEXT,
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS payment_booking_idx ON payment_schedules(booking_id);
CREATE INDEX IF NOT EXISTS payment_due_idx ON payment_schedules(due_at, status);

CREATE TABLE IF NOT EXISTS portal_memberships (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  client_group_id INTEGER NOT NULL REFERENCES client_groups(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'client',
  status TEXT NOT NULL DEFAULT 'invited',
  invited_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  accepted_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS portal_group_email_unique ON portal_memberships(client_group_id, email);
CREATE INDEX IF NOT EXISTS portal_email_idx ON portal_memberships(email, status);

CREATE TABLE IF NOT EXISTS questionnaire_responses (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft',
  response_json TEXT NOT NULL DEFAULT '{}',
  submitted_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS questionnaire_booking_idx ON questionnaire_responses(booking_id);

CREATE TABLE IF NOT EXISTS timeline_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  start_at TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 5,
  owner TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'planned',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS timeline_booking_idx ON timeline_items(booking_id, start_at);

CREATE TABLE IF NOT EXISTS music_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  song TEXT NOT NULL,
  artist TEXT,
  request_type TEXT NOT NULL,
  moment TEXT,
  requested_by TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'requested',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS music_booking_idx ON music_requests(booking_id, request_type);

CREATE TABLE IF NOT EXISTS vendors (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  vendor_type TEXT NOT NULL,
  company TEXT NOT NULL,
  contact_name TEXT,
  email TEXT,
  phone TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS vendors_booking_idx ON vendors(booking_id);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  sender_email TEXT NOT NULL,
  recipient_scope TEXT NOT NULL DEFAULT 'all',
  body TEXT NOT NULL,
  read_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS messages_booking_idx ON messages(booking_id, created_at);

CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  booking_id INTEGER REFERENCES bookings(id),
  document_type TEXT NOT NULL,
  name TEXT NOT NULL,
  object_key TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'staff',
  uploaded_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS documents_booking_idx ON documents(booking_id);

CREATE TABLE IF NOT EXISTS shows (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  title TEXT NOT NULL,
  venue TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT,
  event_type TEXT NOT NULL DEFAULT 'live',
  ticket_url TEXT,
  guest_list_enabled INTEGER NOT NULL DEFAULT 0,
  guest_list_capacity INTEGER,
  status TEXT NOT NULL DEFAULT 'scheduled',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS shows_start_idx ON shows(starts_at, status);

CREATE TABLE IF NOT EXISTS guest_list_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  show_id INTEGER NOT NULL REFERENCES shows(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  party_size INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'confirmed',
  checked_in_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS guest_show_email_unique ON guest_list_entries(show_id, email);
CREATE INDEX IF NOT EXISTS guest_show_status_idx ON guest_list_entries(show_id, status);

CREATE TABLE IF NOT EXISTS credentials (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  name TEXT NOT NULL,
  credential_type TEXT NOT NULL,
  relationship_label TEXT NOT NULL,
  short_copy TEXT,
  evidence_reference TEXT,
  evidence_status TEXT NOT NULL DEFAULT 'pending',
  rights_status TEXT NOT NULL DEFAULT 'pending',
  public_status TEXT NOT NULL DEFAULT 'hidden',
  sort_order INTEGER NOT NULL DEFAULT 0,
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS credentials_publish_idx ON credentials(public_status, sort_order);

CREATE TABLE IF NOT EXISTS content_pages (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  body_json TEXT NOT NULL DEFAULT '{}',
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS content_slug_unique ON content_pages(slug);

CREATE TABLE IF NOT EXISTS automation_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  automation_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled',
  entity_type TEXT,
  entity_id TEXT,
  scheduled_at TEXT,
  started_at TEXT,
  completed_at TEXT,
  error TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS automation_status_idx ON automation_runs(status, scheduled_at);

CREATE TABLE IF NOT EXISTS integrations (
  key TEXT PRIMARY KEY NOT NULL,
  provider TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'not_configured',
  config_json TEXT NOT NULL DEFAULT '{}',
  last_sync_at TEXT,
  last_error TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS integrations_status_idx ON integrations(status);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY NOT NULL,
  value_json TEXT NOT NULL DEFAULT '{}',
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  data_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS audit_entity_idx ON audit_events(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS audit_created_idx ON audit_events(created_at);

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY NOT NULL,
  window_start TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS rate_limits_window_idx ON rate_limits(window_start);

CREATE TABLE IF NOT EXISTS schema_version (
  key TEXT PRIMARY KEY NOT NULL,
  value TEXT NOT NULL
);
INSERT OR REPLACE INTO schema_version(key, value) VALUES ('current', '1.0.0');

INSERT OR IGNORE INTO integrations(key, provider, status, config_json) VALUES
  ('calendar', 'Google Calendar / webhook', 'not_configured', '{}'),
  ('email', 'Resend', 'not_configured', '{}'),
  ('payments', 'Stripe', 'not_configured', '{}'),
  ('contracts', 'E-sign provider', 'not_configured', '{}'),
  ('files', 'Cloudflare R2', 'configured_by_binding', '{}'),
  ('auth', 'Sign in with ChatGPT', 'configured_by_host', '{}');

INSERT OR IGNORE INTO packages(name, audience, description, base_amount_cents, active, sort_order) VALUES
  ('Signature Wedding Experience', 'wedding', 'Reception-first DJ and MC experience with planning support.', 0, 1, 10),
  ('Headliner Wedding Experience', 'wedding', 'Expanded ceremony, cocktail, reception, and production coverage.', 0, 1, 20),
  ('Full Production Wedding Experience', 'wedding', 'Custom multi-zone entertainment and production scope.', 0, 1, 30),
  ('Corporate Event Experience', 'corporate', 'Professional entertainment scoped around program, brand, and audience.', 0, 1, 40),
  ('Live / Nightlife Booking', 'live', 'Talent booking with rider, production, and promotion requirements.', 0, 1, 50);
