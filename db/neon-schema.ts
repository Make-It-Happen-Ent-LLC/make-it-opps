// Native PostgreSQL mirror of the source SQLite/D1 schema.
// Monetary values and existing textual date representations are deliberately preserved.
// Authorization must rely on a verified Neon Auth subject, never membership email alone.
// The existing clerk_user_id column stores that immutable provider subject.
import { sql } from "drizzle-orm";
import {
  index,
  type AnyPgColumn,
  integer,
  primaryKey,
  doublePrecision,
  serial,
  pgTable,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const createdAt = text("created_at").notNull().default(sql`to_char((now() AT TIME ZONE 'UTC'), 'YYYY-MM-DD HH24:MI:SS')`);
const updatedAt = text("updated_at").notNull().default(sql`to_char((now() AT TIME ZONE 'UTC'), 'YYYY-MM-DD HH24:MI:SS')`);

export const staffMembers = pgTable(
  "staff_members",
  {
    email: text("email").primaryKey(),
    clerkUserId: text("clerk_user_id"),
    displayName: text("display_name").notNull(),
    role: text("role").notNull().default("staff"),
    active: integer("active").notNull().default(1),
    createdAt,
    updatedAt,
  },
  (table) => [index("staff_role_idx").on(table.role), uniqueIndex("staff_clerk_user_id_unique").on(table.clerkUserId)],
);

export const contacts = pgTable(
  "contacts",
  {
    id: serial("id").primaryKey(),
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

export const clientGroups = pgTable(
  "client_groups",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    primaryContactId: integer("primary_contact_id").references(() => contacts.id),
    eventType: text("event_type").notNull(),
    status: text("status").notNull().default("prospect"),
    createdAt,
    updatedAt,
  },
  (table) => [index("client_groups_status_idx").on(table.status)],
);

export const leads = pgTable(
  "leads",
  {
    id: serial("id").primaryKey(),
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
    estimatedValue: doublePrecision("estimated_value"),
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

export const leadNotes = pgTable(
  "lead_notes",
  {
    id: serial("id").primaryKey(),
    leadId: integer("lead_id").notNull().references(() => leads.id),
    authorEmail: text("author_email").notNull(),
    body: text("body").notNull(),
    createdAt,
  },
  (table) => [index("lead_notes_lead_idx").on(table.leadId)],
);

export const attributionTouches = pgTable(
  "attribution_touches",
  {
    id: serial("id").primaryKey(),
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

export const events = pgTable(
  "events",
  {
    id: serial("id").primaryKey(),
    kind: text("kind").notNull(),
    title: text("title").notNull(),
    startAt: text("start_at").notNull(),
    endAt: text("end_at").notNull(),
    timezone: text("timezone").notNull().default("America/Chicago"),
    location: text("location"),
    status: text("status").notNull().default("tentative"),
    leadId: integer("lead_id").references(() => leads.id),
    bookingId: integer("booking_id").references((): AnyPgColumn => bookings.id),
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

export const availabilityBlocks = pgTable(
  "availability_blocks",
  {
    id: serial("id").primaryKey(),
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

export const tasks = pgTable(
  "tasks",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    description: text("description"),
    status: text("status").notNull().default("open"),
    priority: text("priority").notNull().default("normal"),
    dueAt: text("due_at"),
    assigneeEmail: text("assignee_email"),
    leadId: integer("lead_id").references(() => leads.id),
    bookingId: integer("booking_id").references((): AnyPgColumn => bookings.id),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("tasks_status_idx").on(table.status),
    index("tasks_due_idx").on(table.dueAt),
    index("tasks_lead_idx").on(table.leadId),
  ],
);

export const packages = pgTable(
  "packages",
  {
    id: serial("id").primaryKey(),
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

export const bookings = pgTable(
  "bookings",
  {
    id: serial("id").primaryKey(),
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

export const proposals = pgTable(
  "proposals",
  {
    id: serial("id").primaryKey(),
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

export const proposalItems = pgTable(
  "proposal_items",
  {
    id: serial("id").primaryKey(),
    proposalId: integer("proposal_id").notNull().references(() => proposals.id),
    label: text("label").notNull(),
    description: text("description"),
    quantity: integer("quantity").notNull().default(1),
    unitAmountCents: integer("unit_amount_cents").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("proposal_items_proposal_idx").on(table.proposalId)],
);

export const contracts = pgTable(
  "contracts",
  {
    id: serial("id").primaryKey(),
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
  (table) => [index("contracts_booking_idx").on(table.bookingId), uniqueIndex("contracts_external_id_unique").on(table.externalId)],
);

export const paymentSchedules = pgTable(
  "payment_schedules",
  {
    id: serial("id").primaryKey(),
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
    uniqueIndex("payments_stripe_session_unique").on(table.stripeSessionId),
  ],
);

export const portalMemberships = pgTable(
  "portal_memberships",
  {
    id: serial("id").primaryKey(),
    clientGroupId: integer("client_group_id").notNull().references(() => clientGroups.id),
    email: text("email").notNull(),
    clerkUserId: text("clerk_user_id"),
    role: text("role").notNull().default("client"),
    status: text("status").notNull().default("invited"),
    invitedAt: text("invited_at").notNull().default(sql`to_char((now() AT TIME ZONE 'UTC'), 'YYYY-MM-DD HH24:MI:SS')`),
    acceptedAt: text("accepted_at"),
    createdAt,
    updatedAt,
  },
  (table) => [
    uniqueIndex("portal_group_email_unique").on(table.clientGroupId, table.email),
    index("portal_email_idx").on(table.email, table.status),
    index("portal_clerk_subject_idx").on(table.clerkUserId, table.status),
    uniqueIndex("portal_group_clerk_subject_unique").on(table.clientGroupId, table.clerkUserId).where(sql`${table.clerkUserId} IS NOT NULL`),
  ],
);

export const questionnaireResponses = pgTable(
  "questionnaire_responses",
  {
    id: serial("id").primaryKey(),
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

export const timelineItems = pgTable(
  "timeline_items",
  {
    id: serial("id").primaryKey(),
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

export const musicRequests = pgTable(
  "music_requests",
  {
    id: serial("id").primaryKey(),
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

export const vendors = pgTable(
  "vendors",
  {
    id: serial("id").primaryKey(),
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

export const messages = pgTable(
  "messages",
  {
    id: serial("id").primaryKey(),
    bookingId: integer("booking_id").notNull().references(() => bookings.id),
    senderEmail: text("sender_email").notNull(),
    recipientScope: text("recipient_scope").notNull().default("all"),
    body: text("body").notNull(),
    readAt: text("read_at"),
    createdAt,
  },
  (table) => [index("messages_booking_idx").on(table.bookingId, table.createdAt)],
);

export const documents = pgTable(
  "documents",
  {
    id: serial("id").primaryKey(),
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

export const shows = pgTable(
  "shows",
  {
    id: serial("id").primaryKey(),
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

export const guestListEntries = pgTable(
  "guest_list_entries",
  {
    id: serial("id").primaryKey(),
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

export const credentials = pgTable(
  "credentials",
  {
    id: serial("id").primaryKey(),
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

export const contentPages = pgTable(
  "content_pages",
  {
    id: serial("id").primaryKey(),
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

export const automationRuns = pgTable(
  "automation_runs",
  {
    id: serial("id").primaryKey(),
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

export const integrations = pgTable(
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

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  valueJson: text("value_json").notNull().default("{}"),
  updatedBy: text("updated_by"),
  createdAt,
  updatedAt,
});

export const auditEvents = pgTable(
  "audit_events",
  {
    id: serial("id").primaryKey(),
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
      sql`(${table.dataJson}::jsonb ->> 'submissionKey')`)
      .where(sql`jsonb_typeof(${table.dataJson}::jsonb -> 'submissionKey') = 'string'`),
  ],
);

export const conversionEvents = pgTable("conversion_events", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  path: text("path").notNull(),
  dataJson: text("data_json").notNull().default("{}"),
  createdAt,
}, table => [index("conversion_created_idx").on(table.createdAt)]);

export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").primaryKey(),
    windowStart: text("window_start").notNull(),
    count: integer("count").notNull().default(1),
    updatedAt,
  },
  (table) => [index("rate_limits_window_idx").on(table.windowStart)],
);

export const schemaVersion = pgTable(
  "schema_version",
  {
    key: text("key").notNull(),
    value: text("value").notNull(),
  },
  (table) => [primaryKey({ columns: [table.key] })],
);

/** Durable Eve conversation access control. Never rely on route token validity alone. */
export const eveSessionOwners = pgTable(
  "eve_session_owners",
  {
    sessionId: text("session_id").primaryKey(),
    channel: text("channel").notNull(),
    principalId: text("principal_id").notNull(),
    createdAt,
  },
  (table) => [index("eve_session_owners_principal_idx").on(table.channel, table.principalId)],
);

export const siteEditorDocuments = pgTable("site_editor_documents", {
 key: text("key").primaryKey(),
 version: integer("version").notNull(),
 draftJson: text("draft_json").notNull(),
 publishedJson: text("published_json"),
 publishedAt: text("published_at"),
 updatedAt,
});
export const siteEditorHistory = pgTable("site_editor_history", {
 id: serial("id").primaryKey(),
 key: text("key").notNull().references(()=>siteEditorDocuments.key),
 version: integer("version").notNull(),
 action: text("action").notNull(),
 actorSubject: text("actor_subject").notNull(),
 draftJson: text("draft_json").notNull(),
 publishedJson: text("published_json"),
 createdAt,
}, table=>[uniqueIndex("site_editor_history_version_unique").on(table.key,table.version)]);
