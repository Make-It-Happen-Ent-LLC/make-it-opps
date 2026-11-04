import { z } from "zod";
import { writeMcpAuditEvent } from "./audit";
import { hasCapability } from "./capabilities";
import { decodePageCursor, encodePageCursor } from "./cursor";
import { McpHttpError, McpToolError, type McpCapability, type McpConfig, type McpIdentity } from "./types";

const leadStages = [
  "new",
  "reviewing",
  "qualified",
  "consultation_scheduled",
  "consultation_completed",
  "proposal_drafting",
  "proposal_sent",
  "proposal_viewed",
  "accepted",
  "contract_pending",
  "deposit_pending",
  "confirmed",
  "planning",
  "final_review",
  "completed",
  "review_requested",
  "referral_requested",
  "nurture",
  "lost",
] as const;

const bookingStatuses = ["planning", "final_review", "completed", "canceled", "rescheduled"] as const;
const taskStatuses = ["open", "in_progress", "blocked", "complete", "canceled"] as const;
const taskPriorities = ["low", "normal", "high", "urgent"] as const;
const eventStatuses = ["tentative", "hold", "confirmed", "blocked", "canceled"] as const;

const pageSchema = {
  limit: z.number().int().min(1).max(50).default(25),
  cursor: z.string().max(256).optional(),
};

const listLeadsSchema = z.object({
  ...pageSchema,
  stage: z.enum(leadStages).optional(),
  eventType: z.string().trim().min(1).max(60).optional(),
});

const getByIdSchema = z.object({ id: z.number().int().positive() });

const dateTimeSchema = z.string().trim().max(40).refine((value) => Number.isFinite(Date.parse(value)), {
  message: "Invalid ISO date/time.",
});

const listCalendarSchema = z
  .object({
    from: dateTimeSchema,
    to: dateTimeSchema,
    status: z.enum(eventStatuses).optional(),
    limit: z.number().int().min(1).max(100).default(50),
    cursor: z.string().max(256).optional(),
  })
  .superRefine((value, context) => {
    const from = Date.parse(value.from);
    const to = Date.parse(value.to);
    if (from > to) context.addIssue({ code: "custom", message: "from must be before to" });
    if (to - from > 120 * 24 * 60 * 60 * 1000) {
      context.addIssue({ code: "custom", message: "Date range cannot exceed 120 days" });
    }
  });

const listBookingsSchema = z.object({
  ...pageSchema,
  status: z.enum(bookingStatuses).optional(),
  fromDate: z.string().date().optional(),
  toDate: z.string().date().optional(),
});

const listTasksSchema = z.object({
  ...pageSchema,
  status: z.enum(taskStatuses).optional(),
  priority: z.enum(taskPriorities).optional(),
  assigneeEmail: z.string().trim().toLowerCase().email().max(200).optional(),
});

type ToolDefinition = {
  name: string;
  title: string;
  description: string;
  requiredCapability: McpCapability;
  inputSchema: Record<string, unknown>;
  outputSchema: Record<string, unknown>;
};

const readAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const toolDefinitions: readonly ToolDefinition[] = [
  {
    name: "djys_list_leads",
    title: "List DJ YS leads",
    description: "List a bounded page of operational lead summaries. Does not return inquiry messages or private notes.",
    requiredCapability: "leads:read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        stage: { type: "string", enum: leadStages },
        eventType: { type: "string", minLength: 1, maxLength: 60 },
        limit: { type: "integer", minimum: 1, maximum: 50, default: 25 },
        cursor: { type: "string", maxLength: 256 },
      },
    },
    outputSchema: listOutputSchema("leads"),
  },
  {
    name: "djys_get_lead",
    title: "Get a DJ YS lead",
    description: "Get one lead's minimal operational and contact summary by stable ID. Does not return inquiry messages or notes.",
    requiredCapability: "leads:read",
    inputSchema: idInputSchema(),
    outputSchema: objectOutputSchema("lead"),
  },
  {
    name: "djys_list_calendar",
    title: "List DJ YS calendar events",
    description: "List event summaries in a bounded date range of at most 120 days. Does not return event notes.",
    requiredCapability: "calendar:read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["from", "to"],
      properties: {
        from: { type: "string", description: "ISO 8601 date or date-time" },
        to: { type: "string", description: "ISO 8601 date or date-time" },
        status: { type: "string", enum: eventStatuses },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 50 },
        cursor: { type: "string", maxLength: 256 },
      },
    },
    outputSchema: listOutputSchema("events"),
  },
  {
    name: "djys_list_bookings",
    title: "List DJ YS bookings",
    description: "List bounded booking summaries without payment amounts or payment records.",
    requiredCapability: "bookings:read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        status: { type: "string", enum: bookingStatuses },
        fromDate: { type: "string", format: "date" },
        toDate: { type: "string", format: "date" },
        limit: { type: "integer", minimum: 1, maximum: 50, default: 25 },
        cursor: { type: "string", maxLength: 256 },
      },
    },
    outputSchema: listOutputSchema("bookings"),
  },
  {
    name: "djys_get_booking",
    title: "Get a DJ YS booking",
    description: "Get one booking's minimal operational summary without payment details.",
    requiredCapability: "bookings:read",
    inputSchema: idInputSchema(),
    outputSchema: objectOutputSchema("booking"),
  },
  {
    name: "djys_list_tasks",
    title: "List DJ YS tasks",
    description: "List bounded task summaries. Staff-role callers only receive tasks assigned to their own email.",
    requiredCapability: "tasks:read",
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        status: { type: "string", enum: taskStatuses },
        priority: { type: "string", enum: taskPriorities },
        assigneeEmail: { type: "string", format: "email", maxLength: 200 },
        limit: { type: "integer", minimum: 1, maximum: 50, default: 25 },
        cursor: { type: "string", maxLength: 256 },
      },
    },
    outputSchema: listOutputSchema("tasks"),
  },
  {
    name: "djys_get_planning_context",
    title: "Get approved DJ YS planning context",
    description: "Get confirmed timeline items, approved music requests, and submitted questionnaire status for one booking. Freeform notes and raw responses are excluded.",
    requiredCapability: "planning:read",
    inputSchema: { type: "object", additionalProperties: false, required: ["bookingId"], properties: { bookingId: { type: "integer", minimum: 1 } } },
    outputSchema: objectOutputSchema("planning"),
  },
];

function idInputSchema(): Record<string, unknown> {
  return { type: "object", additionalProperties: false, required: ["id"], properties: { id: { type: "integer", minimum: 1 } } };
}

function listOutputSchema(key: string): Record<string, unknown> {
  return {
    type: "object",
    additionalProperties: false,
    required: [key, "count"],
    properties: {
      [key]: { type: "array", items: { type: "object" } },
      count: { type: "integer", minimum: 0 },
      nextCursor: { type: ["string", "null"] },
    },
  };
}

function objectOutputSchema(key: string): Record<string, unknown> {
  return { type: "object", additionalProperties: false, required: [key], properties: { [key]: { type: "object" } } };
}

export function listMcpTools(identity: McpIdentity): Array<Record<string, unknown>> {
  return toolDefinitions
    .filter((tool) => hasCapability(identity.capabilities, tool.requiredCapability))
    .map((tool) => ({
      name: tool.name,
      title: tool.title,
      description: tool.description,
      inputSchema: tool.inputSchema,
      outputSchema: tool.outputSchema,
      annotations: readAnnotations,
    }));
}

function parseToolInput<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input ?? {});
  if (!result.success) {
    throw new McpToolError("INVALID_ARGUMENTS", "Tool arguments are invalid.");
  }
  return result.data;
}

function toolByName(name: string): ToolDefinition | undefined {
  return toolDefinitions.find((tool) => tool.name === name);
}

function sqlPage<T>(rows: T[], limit: number, cursorFor: (row: T) => { sort: string; id: number }): { rows: T[]; nextCursor: string | null } {
  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  const last = page.at(-1);
  return { rows: page, nextCursor: hasMore && last ? encodePageCursor(cursorFor(last)) : null };
}

async function listLeads(config: McpConfig, input: unknown) {
  const args = parseToolInput(listLeadsSchema, input);
  const cursor = decodePageCursor(args.cursor);
  const clauses: string[] = [];
  const bindings: unknown[] = [];
  if (args.stage) { clauses.push("lead.stage = ?"); bindings.push(args.stage); }
  if (args.eventType) { clauses.push("lead.event_type = ?"); bindings.push(args.eventType); }
  if (cursor) { clauses.push("lead.id < ?"); bindings.push(cursor.id); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const result = await config.db
    .prepare(
      `SELECT lead.id, TRIM(COALESCE(contact.first_name, '') || ' ' || COALESCE(contact.last_name, '')) AS clientName,
              lead.event_type AS eventType, lead.event_date AS eventDate, lead.venue, lead.city,
              lead.stage, lead.priority, lead.owner_email AS ownerEmail,
              lead.next_action_at AS nextActionAt, lead.created_at AS createdAt, lead.updated_at AS updatedAt
       FROM leads AS lead
       LEFT JOIN contacts AS contact ON contact.id = lead.contact_id
       ${where}
       ORDER BY lead.id DESC
       LIMIT ?`,
    )
    .bind(...bindings, args.limit + 1)
    .all<Record<string, unknown> & { id: number }>();
  const page = sqlPage(result.results, args.limit, (row) => ({ sort: String(row.id), id: row.id }));
  return { leads: page.rows, count: page.rows.length, nextCursor: page.nextCursor };
}

async function getLead(config: McpConfig, input: unknown) {
  const args = parseToolInput(getByIdSchema, input);
  const lead = await config.db
    .prepare(
      `SELECT lead.id, TRIM(COALESCE(contact.first_name, '') || ' ' || COALESCE(contact.last_name, '')) AS clientName,
              contact.email AS contactEmail, contact.phone AS contactPhone, contact.company,
              lead.event_type AS eventType, lead.event_date AS eventDate, lead.venue, lead.city,
              lead.guest_count AS guestCount, lead.budget_range AS budgetRange, lead.source,
              lead.stage, lead.priority, lead.estimated_value AS estimatedValue,
              lead.owner_email AS ownerEmail, lead.next_action_at AS nextActionAt,
              lead.created_at AS createdAt, lead.updated_at AS updatedAt
       FROM leads AS lead
       LEFT JOIN contacts AS contact ON contact.id = lead.contact_id
       WHERE lead.id = ? LIMIT 1`,
    )
    .bind(args.id)
    .first<Record<string, unknown>>();
  if (!lead) throw new McpToolError("NOT_FOUND", "Lead was not found.");
  return { lead };
}

async function listCalendar(config: McpConfig, input: unknown) {
  const args = parseToolInput(listCalendarSchema, input);
  const cursor = decodePageCursor(args.cursor);
  const clauses = ["event.start_at >= ?", "event.start_at <= ?"];
  const bindings: unknown[] = [new Date(args.from).toISOString(), new Date(args.to).toISOString()];
  if (args.status) { clauses.push("event.status = ?"); bindings.push(args.status); }
  if (cursor) {
    clauses.push("(event.start_at > ? OR (event.start_at = ? AND event.id > ?))");
    bindings.push(cursor.sort, cursor.sort, cursor.id);
  }
  const result = await config.db
    .prepare(
      `SELECT event.id, event.kind, event.title, event.start_at AS startAt, event.end_at AS endAt,
              event.timezone, event.location, event.status, event.lead_id AS leadId,
              event.booking_id AS bookingId
       FROM events AS event
       WHERE ${clauses.join(" AND ")}
       ORDER BY event.start_at ASC, event.id ASC
       LIMIT ?`,
    )
    .bind(...bindings, args.limit + 1)
    .all<Record<string, unknown> & { id: number; startAt: string }>();
  const page = sqlPage(result.results, args.limit, (row) => ({ sort: row.startAt, id: row.id }));
  return { events: page.rows, count: page.rows.length, nextCursor: page.nextCursor };
}

async function listBookings(config: McpConfig, input: unknown) {
  const args = parseToolInput(listBookingsSchema, input);
  if (args.fromDate && args.toDate && args.fromDate > args.toDate) {
    throw new McpToolError("INVALID_DATE_RANGE", "fromDate must be before toDate.");
  }
  const cursor = decodePageCursor(args.cursor);
  const clauses: string[] = [];
  const bindings: unknown[] = [];
  if (args.status) { clauses.push("booking.status = ?"); bindings.push(args.status); }
  if (args.fromDate) { clauses.push("booking.event_date >= ?"); bindings.push(args.fromDate); }
  if (args.toDate) { clauses.push("booking.event_date <= ?"); bindings.push(args.toDate); }
  if (cursor) { clauses.push("booking.id < ?"); bindings.push(cursor.id); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const result = await config.db
    .prepare(
      `SELECT booking.id, client_group.name AS clientName, client_group.event_type AS eventType,
              booking.event_date AS eventDate, booking.venue, booking.status,
              booking.contract_status AS contractStatus, booking.lead_id AS leadId,
              booking.client_group_id AS clientGroupId, booking.created_at AS createdAt,
              booking.updated_at AS updatedAt
       FROM bookings AS booking
       LEFT JOIN client_groups AS client_group ON client_group.id = booking.client_group_id
       ${where}
       ORDER BY booking.id DESC
       LIMIT ?`,
    )
    .bind(...bindings, args.limit + 1)
    .all<Record<string, unknown> & { id: number }>();
  const page = sqlPage(result.results, args.limit, (row) => ({ sort: String(row.id), id: row.id }));
  return { bookings: page.rows, count: page.rows.length, nextCursor: page.nextCursor };
}

async function getBooking(config: McpConfig, input: unknown) {
  const args = parseToolInput(getByIdSchema, input);
  const booking = await config.db
    .prepare(
      `SELECT booking.id, client_group.name AS clientName, client_group.event_type AS eventType,
              booking.event_date AS eventDate, booking.venue, booking.status,
              booking.contract_status AS contractStatus, booking.lead_id AS leadId,
              booking.client_group_id AS clientGroupId, booking.event_id AS eventId,
              package.name AS packageName, booking.created_at AS createdAt, booking.updated_at AS updatedAt
       FROM bookings AS booking
       LEFT JOIN client_groups AS client_group ON client_group.id = booking.client_group_id
       LEFT JOIN packages AS package ON package.id = booking.package_id
       WHERE booking.id = ? LIMIT 1`,
    )
    .bind(args.id)
    .first<Record<string, unknown>>();
  if (!booking) throw new McpToolError("NOT_FOUND", "Booking was not found.");
  return { booking };
}

async function listTasks(config: McpConfig, identity: McpIdentity, input: unknown) {
  const args = parseToolInput(listTasksSchema, input);
  const cursor = decodePageCursor(args.cursor);
  const clauses: string[] = [];
  const bindings: unknown[] = [];
  if (identity.role === "staff") {
    clauses.push("task.assignee_email = ?");
    bindings.push(identity.email);
  } else if (args.assigneeEmail) {
    clauses.push("task.assignee_email = ?");
    bindings.push(args.assigneeEmail);
  }
  if (args.status) { clauses.push("task.status = ?"); bindings.push(args.status); }
  if (args.priority) { clauses.push("task.priority = ?"); bindings.push(args.priority); }
  if (cursor) { clauses.push("task.id < ?"); bindings.push(cursor.id); }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const result = await config.db
    .prepare(
      `SELECT task.id, task.title, task.status, task.priority, task.due_at AS dueAt,
              task.assignee_email AS assigneeEmail, task.lead_id AS leadId,
              task.booking_id AS bookingId, task.created_at AS createdAt, task.updated_at AS updatedAt
       FROM tasks AS task
       ${where}
       ORDER BY task.id DESC
       LIMIT ?`,
    )
    .bind(...bindings, args.limit + 1)
    .all<Record<string, unknown> & { id: number }>();
  const page = sqlPage(result.results, args.limit, (row) => ({ sort: String(row.id), id: row.id }));
  return { tasks: page.rows, count: page.rows.length, nextCursor: page.nextCursor };
}

async function getPlanningContext(config: McpConfig, input: unknown) {
  const args = parseToolInput(z.object({ bookingId: z.number().int().positive() }), input);
  const bookingStatement = config.db.prepare(
    `SELECT booking.id, client_group.name AS clientName, client_group.event_type AS eventType,
            booking.event_date AS eventDate, booking.venue, booking.status
     FROM bookings AS booking
     LEFT JOIN client_groups AS client_group ON client_group.id = booking.client_group_id
     WHERE booking.id = ? LIMIT 1`,
  ).bind(args.bookingId);
  const questionnaireStatement = config.db.prepare(
    `SELECT id, status, submitted_at AS submittedAt, version
     FROM questionnaire_responses
     WHERE booking_id = ? AND status = 'submitted'
     ORDER BY version DESC LIMIT 1`,
  ).bind(args.bookingId);
  const timelineStatement = config.db.prepare(
    `SELECT id, title, category, start_at AS startAt, duration_minutes AS durationMinutes,
            owner, status, sort_order AS sortOrder
     FROM timeline_items
     WHERE booking_id = ? AND status IN ('confirmed', 'complete')
     ORDER BY start_at ASC, sort_order ASC, id ASC LIMIT 250`,
  ).bind(args.bookingId);
  const musicStatement = config.db.prepare(
    `SELECT id, song, artist, request_type AS requestType, moment, status
     FROM music_requests
     WHERE booking_id = ? AND status IN ('approved', 'confirmed')
     ORDER BY id ASC LIMIT 500`,
  ).bind(args.bookingId);

  const [bookingResult, questionnaireResult, timelineResult, musicResult] = await config.db.batch([
    bookingStatement,
    questionnaireStatement,
    timelineStatement,
    musicStatement,
  ]);
  const booking = bookingResult.results[0] as Record<string, unknown> | undefined;
  if (!booking) throw new McpToolError("NOT_FOUND", "Booking was not found.");
  return {
    planning: {
      booking,
      questionnaire: (questionnaireResult.results[0] as Record<string, unknown> | undefined) ?? { status: "not_submitted" },
      confirmedTimeline: timelineResult.results,
      approvedMusic: musicResult.results,
    },
  };
}

function resultCount(value: Record<string, unknown>): number | undefined {
  if (typeof value.count === "number") return value.count;
  return undefined;
}

export async function callMcpTool(options: {
  config: McpConfig;
  identity: McpIdentity;
  name: string;
  argumentsValue: unknown;
}): Promise<{ content: Array<{ type: "text"; text: string }>; structuredContent?: Record<string, unknown>; isError: boolean }> {
  const { config, identity, name, argumentsValue } = options;
  const definition = toolByName(name);
  if (!definition) throw new McpToolError("TOOL_NOT_FOUND", "Tool is not available.");
  if (!hasCapability(identity.capabilities, definition.requiredCapability)) {
    await writeMcpAuditEvent(config.db, identity, "mcp.tool.denied", "mcp_tool", name, {
      requiredCapability: definition.requiredCapability,
    });
    throw new McpHttpError(403, -32003, "CAPABILITY_FORBIDDEN", "Tool is not permitted for this role.");
  }

  let data: Record<string, unknown>;
  switch (name) {
    case "djys_list_leads": data = await listLeads(config, argumentsValue); break;
    case "djys_get_lead": data = await getLead(config, argumentsValue); break;
    case "djys_list_calendar": data = await listCalendar(config, argumentsValue); break;
    case "djys_list_bookings": data = await listBookings(config, argumentsValue); break;
    case "djys_get_booking": data = await getBooking(config, argumentsValue); break;
    case "djys_list_tasks": data = await listTasks(config, identity, argumentsValue); break;
    case "djys_get_planning_context": data = await getPlanningContext(config, argumentsValue); break;
    default: throw new McpToolError("TOOL_NOT_FOUND", "Tool is not available.");
  }

  await writeMcpAuditEvent(config.db, identity, "mcp.tool.read", "mcp_tool", name, {
    count: resultCount(data),
  });
  const count = resultCount(data);
  const summary = count === undefined ? `${definition.title} completed.` : `${definition.title} returned ${count} record${count === 1 ? "" : "s"}.`;
  return { content: [{ type: "text", text: summary }], structuredContent: data, isError: false };
}

export function mcpToolErrorResult(error: McpToolError) {
  return {
    content: [{ type: "text" as const, text: error.message }],
    isError: true,
    _meta: { "com.djys/error-code": error.publicCode },
  };
}
