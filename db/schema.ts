import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const createdAt = text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`);
const updatedAt = text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`);

export const staffMembers = sqliteTable(
  "staff_members",
  {
    email: text("email").primaryKey(),
    displayName: text("display_name").notNull(),
    role: text("role").notNull().default("staff"),
    active: integer("active").notNull().default(1),
    createdAt,
    updatedAt,
  },
  (table) => [index("staff_role_idx").on(table.role)],
);

export const contacts = sqliteTable(
  "contacts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull().default(""),
    email: text("email").notNull(),
    phone: text("phone"),
    contactType: text("contact_type").notNull().default("prospect"),
    company: text("company"),
    city: text("city"),
    notes: text("notes"),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("contacts_email_unique").on(table.email),
    index("contacts_type_idx").on(table.contactType),
  ],
);

export const clientGroups = sqliteTable(
  "client_groups",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    primaryContactId: integer("primary_contact_id").references(() => contacts.id),
    eventType: text("event_type").notNull(),
    status: text("status").notNull().default("prospect"),
    createdAt,
    updatedAt,
  },
  (table) => [index("client_groups_status_idx").on(table.status)],
);

export const leads = sqliteTable(
  "leads",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    contactId: integer("contact_id").references(() => contacts.id),
    clientGroupId: integer("client_group_id").references(() => clientGroups.id),
    eventType: text("event_type").notNull(),
    eventDate: text("event_date"),
    venue: text("venue"),
    city: text("city"),
    guestCount: integer("guest_count"),
    budgetRange: text("budget_range"),
    message: text("message"),
    source: text("source").notNull().default("website"),
    sourcePage: text("source_page").notNull().default("/"),
    submissionKey: text("submission_key"),
    stage: text("stage").notNull().default("new"),
    priority: text("priority").notNull().default("normal"),
    estimatedValue: real("estimated_value"),
    ownerEmail: text("owner_email"),
    nextActionAt: text("next_action_at"),
    lostReason: text("lost_reason"),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("leads_stage_idx").on(table.stage),
    index("leads_event_date_idx").on(table.eventDate),
    index("leads_owner_idx").on(table.ownerEmail),
    index("leads_contact_idx").on(table.contactId),
    uniqueIndex("leads_submission_key_unique").on(table.submissionKey),
  ],
);

export const leadNotes = sqliteTable(
  "lead_notes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    leadId: integer("lead_id").notNull().references(() => leads.id),
    authorEmail: text("author_email").notNull(),
    body: text("body").notNull(),
    createdAt,
  },
  (table) => [index("lead_notes_lead_idx").on(table.leadId)],
);

export const attributionTouches = sqliteTable(
  "attribution_touches",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    leadId: integer("lead_id").references(() => leads.id),
    source: text("source"),
    medium: text("medium"),
    campaign: text("campaign"),
    content: text("content"),
    landingPage: text("landing_page"),
    referrer: text("referrer"),
    createdAt,
  },
  (table) => [index("attribution_lead_idx").on(table.leadId)],
);

export const events = sqliteTable(
  "events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    kind: text("kind").notNull(),
    title: text("title").notNull(),
    startAt: text("start_at").notNull(),
    endAt: text("end_at").notNull(),
    timezone: text("timezone").notNull().default("America/Chicago"),
    location: text("location"),
    status: text("status").notNull().default("tentative"),
    leadId: integer("lead_id").references(() => leads.id),
    bookingId: integer("booking_id"),
    externalCalendarId: text("external_calendar_id"),
    notes: text("notes"),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("events_start_idx").on(table.startAt),
    index("events_status_idx").on(table.status),
    index("events_lead_idx").on(table.leadId),
  ],
);

export const availabilityBlocks = sqliteTable(
  "availability_blocks",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    startAt: text("start_at").notNull(),
    endAt: text("end_at").notNull(),
    reason: text("reason").notNull(),
    source: text("source").notNull().default("manual"),
    externalId: text("external_id"),
    status: text("status").notNull().default("active"),
    createdAt,
    updatedAt,
  },
  (table) => [index("availability_range_idx").on(table.startAt, table.endAt)],
);

export const tasks = sqliteTable(
  "tasks",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    description: text("description"),
    status: text("status").notNull().default("open"),
    priority: text("priority").notNull().default("normal"),
    dueAt: text("due_at"),
    assigneeEmail: text("assignee_email"),
    leadId: integer("lead_id").references(() => leads.id),
    bookingId: integer("booking_id"),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("tasks_status_idx").on(table.status),
    index("tasks_due_idx").on(table.dueAt),
    index("tasks_lead_idx").on(table.leadId),
  ],
);

export const packages = sqliteTable(
  "packages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    audience: text("audience").notNull(),
    description: text("description").notNull(),
    baseAmountCents: integer("base_amount_cents").notNull().default(0),
    active: integer("active").notNull().default(1),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt,
    updatedAt,
  },
  (table) => [index("packages_audience_idx").on(table.audience, table.active)],
);

export const bookings = sqliteTable(
  "bookings",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    leadId: integer("lead_id").references(() => leads.id),
    clientGroupId: integer("client_group_id").references(() => clientGroups.id),
    eventId: integer("event_id").references(() => events.id),
    packageId: integer("package_id").references(() => packages.id),
    status: text("status").notNull().default("planning"),
    contractStatus: text("contract_status").notNull().default("not_sent"),
    paymentStatus: text("payment_status").notNull().default("not_started"),
    totalAmountCents: integer("total_amount_cents").notNull().default(0),
    depositAmountCents: integer("deposit_amount_cents").notNull().default(0),
    balanceDueCents: integer("balance_due_cents").notNull().default(0),
    eventDate: text("event_date").notNull(),
    venue: text("venue"),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("bookings_status_idx").on(table.status),
    index("bookings_date_idx").on(table.eventDate),
    index("bookings_client_group_idx").on(table.clientGroupId),
  ],
);

export const proposals = sqliteTable(
  "proposals",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    leadId: integer("lead_id").references(() => leads.id),
    bookingId: integer("booking_id").references(() => bookings.id),
    packageId: integer("package_id").references(() => packages.id),
    version: integer("version").notNull().default(1),
    status: text("status").notNull().default("draft"),
    totalAmountCents: integer("total_amount_cents").notNull().default(0),
    expiresAt: text("expires_at"),
    publicToken: text("public_token").notNull(),
    viewedAt: text("viewed_at"),
    sentAt: text("sent_at"),
    acceptedAt: text("accepted_at"),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("proposal_public_token_unique").on(table.publicToken),
    index("proposals_status_idx").on(table.status),
    index("proposals_lead_idx").on(table.leadId),
  ],
);

export const proposalItems = sqliteTable(
  "proposal_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    proposalId: integer("proposal_id").notNull().references(() => proposals.id),
    label: text("label").notNull(),
    description: text("description"),
    quantity: integer("quantity").notNull().default(1),
    unitAmountCents: integer("unit_amount_cents").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("proposal_items_proposal_idx").on(table.proposalId)],
);

export const contracts = sqliteTable(
  "contracts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").references(() => bookings.id),
    proposalId: integer("proposal_id").references(() => proposals.id),
    provider: text("provider").notNull().default("unconfigured"),
    externalId: text("external_id"),
    status: text("status").notNull().default("not_sent"),
    signerName: text("signer_name"),
    signerEmail: text("signer_email"),
    sentAt: text("sent_at"),
    signedAt: text("signed_at"),
    documentKey: text("document_key"),
    createdAt,
    updatedAt,
  },
  (table) => [index("contracts_booking_idx").on(table.bookingId)],
);

export const paymentSchedules = sqliteTable(
  "payment_schedules",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").notNull().references(() => bookings.id),
    label: text("label").notNull(),
    amountCents: integer("amount_cents").notNull(),
    dueAt: text("due_at").notNull(),
    status: text("status").notNull().default("pending"),
    stripeSessionId: text("stripe_session_id"),
    paidAt: text("paid_at"),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("payment_booking_idx").on(table.bookingId),
    index("payment_due_idx").on(table.dueAt, table.status),
  ],
);

export const portalMemberships = sqliteTable(
  "portal_memberships",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    clientGroupId: integer("client_group_id").notNull().references(() => clientGroups.id),
    email: text("email").notNull(),
    role: text("role").notNull().default("client"),
    status: text("status").notNull().default("invited"),
    invitedAt: text("invited_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    acceptedAt: text("accepted_at"),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("portal_group_email_unique").on(table.clientGroupId, table.email),
    index("portal_email_idx").on(table.email, table.status),
  ],
);

export const questionnaireResponses = sqliteTable(
  "questionnaire_responses",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").notNull().references(() => bookings.id),
    version: integer("version").notNull().default(1),
    status: text("status").notNull().default("draft"),
    responseJson: text("response_json").notNull().default("{}"),
    submittedAt: text("submitted_at"),
    createdAt,
    updatedAt,
  },
  (table) => [index("questionnaire_booking_idx").on(table.bookingId)],
);

export const timelineItems = sqliteTable(
  "timeline_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").notNull().references(() => bookings.id),
    title: text("title").notNull(),
    category: text("category").notNull(),
    startAt: text("start_at").notNull(),
    durationMinutes: integer("duration_minutes").notNull().default(5),
    owner: text("owner"),
    notes: text("notes"),
    status: text("status").notNull().default("planned"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt,
    updatedAt,
  },
  (table) => [index("timeline_booking_idx").on(table.bookingId, table.startAt)],
);

export const musicRequests = sqliteTable(
  "music_requests",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").notNull().references(() => bookings.id),
    song: text("song").notNull(),
    artist: text("artist"),
    requestType: text("request_type").notNull(),
    moment: text("moment"),
    requestedBy: text("requested_by"),
    notes: text("notes"),
    status: text("status").notNull().default("requested"),
    createdAt,
    updatedAt,
  },
  (table) => [index("music_booking_idx").on(table.bookingId, table.requestType)],
);

export const vendors = sqliteTable(
  "vendors",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").notNull().references(() => bookings.id),
    vendorType: text("vendor_type").notNull(),
    company: text("company").notNull(),
    contactName: text("contact_name"),
    email: text("email"),
    phone: text("phone"),
    notes: text("notes"),
    createdAt,
    updatedAt,
  },
  (table) => [index("vendors_booking_idx").on(table.bookingId)],
);

export const messages = sqliteTable(
  "messages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").notNull().references(() => bookings.id),
    senderEmail: text("sender_email").notNull(),
    recipientScope: text("recipient_scope").notNull().default("all"),
    body: text("body").notNull(),
    readAt: text("read_at"),
    createdAt,
  },
  (table) => [index("messages_booking_idx").on(table.bookingId, table.createdAt)],
);

export const documents = sqliteTable(
  "documents",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    bookingId: integer("booking_id").references(() => bookings.id),
    documentType: text("document_type").notNull(),
    name: text("name").notNull(),
    objectKey: text("object_key").notNull(),
    visibility: text("visibility").notNull().default("staff"),
    uploadedBy: text("uploaded_by").notNull(),
    createdAt,
    updatedAt,
  },
  (table) => [index("documents_booking_idx").on(table.bookingId)],
);

export const shows = sqliteTable(
  "shows",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    venue: text("venue").notNull(),
    startsAt: text("starts_at").notNull(),
    endsAt: text("ends_at"),
    eventType: text("event_type").notNull().default("live"),
    ticketUrl: text("ticket_url"),
    guestListEnabled: integer("guest_list_enabled").notNull().default(0),
    guestListCapacity: integer("guest_list_capacity"),
    status: text("status").notNull().default("scheduled"),
    createdAt,
    updatedAt,
  },
  (table) => [index("shows_start_idx").on(table.startsAt, table.status)],
);

export const guestListEntries = sqliteTable(
  "guest_list_entries",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    showId: integer("show_id").notNull().references(() => shows.id),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    partySize: integer("party_size").notNull().default(1),
    status: text("status").notNull().default("confirmed"),
    checkedInAt: text("checked_in_at"),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("guest_show_email_unique").on(table.showId, table.email),
    index("guest_show_status_idx").on(table.showId, table.status),
  ],
);

export const credentials = sqliteTable(
  "credentials",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    credentialType: text("credential_type").notNull(),
    relationshipLabel: text("relationship_label").notNull(),
    shortCopy: text("short_copy"),
    evidenceReference: text("evidence_reference"),
    evidenceStatus: text("evidence_status").notNull().default("pending"),
    rightsStatus: text("rights_status").notNull().default("pending"),
    publicStatus: text("public_status").notNull().default("hidden"),
    sortOrder: integer("sort_order").notNull().default(0),
    reviewedBy: text("reviewed_by"),
    reviewedAt: text("reviewed_at"),
    createdAt,
    updatedAt,
  },
  (table) => [index("credentials_publish_idx").on(table.publicStatus, table.sortOrder)],
);

export const contentPages = sqliteTable(
  "content_pages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    status: text("status").notNull().default("draft"),
    bodyJson: text("body_json").notNull().default("{}"),
    updatedBy: text("updated_by"),
    createdAt,
    updatedAt,
  },
  (table) => [uniqueIndex("content_slug_unique").on(table.slug)],
);

export const automationRuns = sqliteTable(
  "automation_runs",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    automationKey: text("automation_key").notNull(),
    status: text("status").notNull().default("scheduled"),
    entityType: text("entity_type"),
    entityId: text("entity_id"),
    scheduledAt: text("scheduled_at"),
    startedAt: text("started_at"),
    completedAt: text("completed_at"),
    error: text("error"),
    createdAt,
    updatedAt,
  },
  (table) => [index("automation_status_idx").on(table.status, table.scheduledAt)],
);

export const integrations = sqliteTable(
  "integrations",
  {
    key: text("key").primaryKey(),
    provider: text("provider").notNull(),
    status: text("status").notNull().default("not_configured"),
    configJson: text("config_json").notNull().default("{}"),
    lastSyncAt: text("last_sync_at"),
    lastError: text("last_error"),
    createdAt,
    updatedAt,
  },
  (table) => [index("integrations_status_idx").on(table.status)],
);

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  valueJson: text("value_json").notNull().default("{}"),
  updatedBy: text("updated_by"),
  createdAt,
  updatedAt,
});

export const auditEvents = sqliteTable(
  "audit_events",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    actorEmail: text("actor_email").notNull(),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    dataJson: text("data_json").notNull().default("{}"),
    createdAt,
  },
  (table) => [
    index("audit_entity_idx").on(table.entityType, table.entityId),
    index("audit_created_idx").on(table.createdAt),
    uniqueIndex("audit_command_retry_unique").on(table.actorEmail, table.action,
      sql`CASE WHEN json_valid(${table.dataJson}) THEN json_extract(${table.dataJson}, '$.submissionKey') END`)
      .where(sql`CASE WHEN json_valid(${table.dataJson}) THEN json_type(${table.dataJson}, '$.submissionKey') = 'text' ELSE 0 END`),
  ],
);

export const rateLimits = sqliteTable(
  "rate_limits",
  {
    key: text("key").primaryKey(),
    windowStart: text("window_start").notNull(),
    count: integer("count").notNull().default(1),
    updatedAt,
  },
  (table) => [index("rate_limits_window_idx").on(table.windowStart)],
);

export const schemaVersion = sqliteTable(
  "schema_version",
  {
    key: text("key").notNull(),
    value: text("value").notNull(),
  },
  (table) => [primaryKey({ columns: [table.key] })],
);
