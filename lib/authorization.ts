import type { AdminSnapshot, BookingRecord } from './domain';

export const staffRoles = ['owner', 'manager', 'sales', 'operations', 'content', 'staff'] as const;
export type StaffRole = (typeof staffRoles)[number];

export const staffCapabilities = [
  'snapshot.sales',
  'snapshot.operations',
  'snapshot.finance',
  'snapshot.content',
  'snapshot.system',
  'snapshot.team',
  'lead.write',
  'event.write',
  'task.write',
  'proposal.write',
  'booking.create',
  'booking.write',
  'payment.reconcile',
  'portal.manage',
  'live.schedule',
  'live.checkin',
  'content.publish',
  'package.manage',
  'automation.manage',
  'integration.configure',
  'staff.manage',
] as const;
export type StaffCapability = (typeof staffCapabilities)[number];

const allStaffCapabilities = new Set<StaffCapability>(staffCapabilities);

const capabilitiesByStaffRole: Record<StaffRole, ReadonlySet<StaffCapability>> = {
  owner: allStaffCapabilities,
  manager: new Set([
    'snapshot.sales',
    'snapshot.operations',
    'snapshot.finance',
    'snapshot.content',
    'snapshot.system',
    'snapshot.team',
    'lead.write',
    'event.write',
    'task.write',
    'proposal.write',
    'booking.create',
    'booking.write',
    'payment.reconcile',
    'portal.manage',
    'live.schedule',
    'live.checkin',
    'content.publish',
    'package.manage',
    'automation.manage',
  ]),
  sales: new Set([
    'snapshot.sales',
    'lead.write',
    'event.write',
    'task.write',
    'proposal.write',
    'booking.create',
  ]),
  operations: new Set([
    'snapshot.operations',
    'event.write',
    'task.write',
    'booking.write',
    'portal.manage',
    'live.schedule',
    'live.checkin',
  ]),
  content: new Set(['snapshot.content', 'task.write', 'content.publish']),
  staff: new Set(['snapshot.operations', 'task.write', 'live.checkin']),
};

const capabilityByAdminCommand: Readonly<Record<string, StaffCapability>> = {
  'lead.stage': 'lead.write',
  'lead.note': 'lead.write',
  'lead.assign': 'lead.write',
  'event.create': 'event.write',
  'event.update': 'event.write',
  'task.create': 'task.write',
  'task.toggle': 'task.write',
  'proposal.create': 'proposal.write',
  'proposal.status': 'proposal.write',
  'booking.create': 'booking.create',
  'booking.status': 'booking.write',
  'payment.status': 'payment.reconcile',
  'payment.upsert': 'payment.reconcile',
  'contract.upsert': 'payment.reconcile',
  'portal.invite': 'portal.manage',
  'portal.revoke': 'portal.manage',
  'show.create': 'live.schedule',
  'show.update': 'live.schedule',
  'show.archive': 'live.schedule',
  'guest.checkin': 'live.checkin',
  'credential.status': 'content.publish',
  'package.create': 'package.manage',
  'package.update': 'package.manage',
  'package.archive': 'package.manage',
  'automation.retry': 'automation.manage',
  'automation.run': 'automation.manage',
  'integration.status': 'integration.configure',
  'staff.upsert': 'staff.manage',
  'staff.status': 'staff.manage',
};

export const adminExportKinds = ['leads', 'bookings', 'payments', 'events', 'clients', 'guest-list', 'audit', 'team'] as const;
export type AdminExportKind = (typeof adminExportKinds)[number];

const exportCapabilities: Record<AdminExportKind, readonly StaffCapability[]> = {
  leads: ['snapshot.sales'],
  bookings: ['snapshot.sales', 'snapshot.operations', 'snapshot.finance'],
  payments: ['snapshot.finance'],
  events: ['snapshot.sales', 'snapshot.operations'],
  clients: ['snapshot.sales', 'snapshot.operations'],
  'guest-list': ['snapshot.operations'],
  audit: ['snapshot.system'],
  team: ['snapshot.team'],
};

export function normalizeStaffRole(role: string): StaffRole | null {
  return (staffRoles as readonly string[]).includes(role) ? role as StaffRole : null;
}

export function getStaffCapabilities(role: string): StaffCapability[] {
  const normalized = normalizeStaffRole(role);
  return normalized ? [...capabilitiesByStaffRole[normalized]] : [];
}

export function hasStaffCapability(role: string, capability: StaffCapability): boolean {
  const normalized = normalizeStaffRole(role);
  return normalized ? capabilitiesByStaffRole[normalized].has(capability) : false;
}

export function canRunAdminCommand(role: string, commandType: string): boolean {
  const capability = capabilityByAdminCommand[commandType];
  return Boolean(capability && hasStaffCapability(role, capability));
}

export function isAdminExportKind(value: string): value is AdminExportKind {
  return (adminExportKinds as readonly string[]).includes(value);
}

export function canExportAdminKind(role: string, kind: AdminExportKind): boolean {
  return exportCapabilities[kind].some((capability) => hasStaffCapability(role, capability));
}

function projectOperationalBooking(booking: BookingRecord): BookingRecord {
  return {
    id: booking.id,
    clientName: booking.clientName,
    eventType: booking.eventType,
    eventDate: booking.eventDate,
    venue: booking.venue,
    status: booking.status,
    contractStatus: booking.contractStatus,
    packageName: booking.packageName,
    portalCompletion: booking.portalCompletion,
  };
}

export function projectAdminSnapshot(snapshot: AdminSnapshot, role: string): AdminSnapshot {
  const sales = hasStaffCapability(role, 'snapshot.sales');
  const operations = hasStaffCapability(role, 'snapshot.operations');
  const finance = hasStaffCapability(role, 'snapshot.finance');
  const content = hasStaffCapability(role, 'snapshot.content');
  const system = hasStaffCapability(role, 'snapshot.system');
  const team = hasStaffCapability(role, 'snapshot.team');

  return {
    ...snapshot,
    metrics: {
      newLeads: sales ? snapshot.metrics.newLeads : 0,
      upcomingEvents: sales || operations ? snapshot.metrics.upcomingEvents : 0,
      openTasks: sales || operations || content ? snapshot.metrics.openTasks : 0,
      pipelineValue: sales ? snapshot.metrics.pipelineValue : 0,
      collectedRevenue: finance ? snapshot.metrics.collectedRevenue : 0,
      outstandingBalance: finance ? snapshot.metrics.outstandingBalance : 0,
      responseSlaMinutes: sales ? snapshot.metrics.responseSlaMinutes : 0,
      portalCompletion: operations ? snapshot.metrics.portalCompletion : 0,
    },
    leads: sales ? snapshot.leads : [],
    events: sales || operations ? snapshot.events : [],
    tasks: sales || operations || content ? snapshot.tasks : [],
    bookings: finance
      ? snapshot.bookings
      : sales || operations
        ? snapshot.bookings.map(projectOperationalBooking)
        : [],
    proposals: sales ? snapshot.proposals : [],
    clients: sales || operations ? snapshot.clients : [],
    packages: sales || operations || finance ? snapshot.packages : [],
    payments: finance ? snapshot.payments : [],
    portals: operations ? snapshot.portals : [],
    shows: operations ? snapshot.shows : [],
    guestList: operations ? snapshot.guestList : [],
    credentials: content ? snapshot.credentials : [],
    automations: system ? snapshot.automations : [],
    integrations: system ? snapshot.integrations : [],
    team: team ? snapshot.team : [],
    audit: system ? snapshot.audit : [],
  };
}

export const portalRoles = ['client', 'partner', 'planner', 'parent'] as const;
export type PortalRole = (typeof portalRoles)[number];

export const portalCapabilities = [
  'music.add',
  'questionnaire.save',
  'message.send',
  'timeline.status',
] as const;
export type PortalCapability = (typeof portalCapabilities)[number];

const capabilitiesByPortalRole: Record<PortalRole, ReadonlySet<PortalCapability>> = {
  client: new Set(portalCapabilities),
  partner: new Set(portalCapabilities),
  planner: new Set(portalCapabilities),
  parent: new Set(['music.add', 'message.send']),
};

export function normalizePortalRole(role: string): PortalRole | null {
  return (portalRoles as readonly string[]).includes(role) ? role as PortalRole : null;
}

export function getPortalCapabilities(role: string): PortalCapability[] {
  const normalized = normalizePortalRole(role);
  return normalized ? [...capabilitiesByPortalRole[normalized]] : [];
}

/** Planners receive operational booking data, never client payment details. */
export function canReadPortalFinancials(role: string): boolean {
  return role === 'client' || role === 'partner' || role === 'parent';
}

export function canRunPortalCommand(role: string, commandType: string): boolean {
  const normalized = normalizePortalRole(role);
  if (!normalized || !(portalCapabilities as readonly string[]).includes(commandType)) return false;
  return capabilitiesByPortalRole[normalized].has(commandType as PortalCapability);
}

export function isFinancialDocumentType(documentType: string): boolean {
  return /(?:^|[_\s-])(invoice|payment|receipt|contract|proposal)(?:$|[_\s-])/i.test(documentType);
}

/** File metadata and bytes use the same role/financial boundary. */
export function canReadPortalDocument(role: string, document: { visibility: string; documentType: string }): boolean {
  if (!normalizePortalRole(role)) return false;
  const financialType = isFinancialDocumentType(document.documentType);
  if (financialType && !canReadPortalFinancials(role)) return false;
  return (document.visibility === 'client' && canReadPortalFinancials(role)) || document.visibility === 'all' || document.visibility === role;
}

export function projectAdminCommandResult(result: unknown, commandType: string, role: string): unknown {
  if (commandType !== 'booking.create' || hasStaffCapability(role, 'snapshot.finance') || !result || typeof result !== 'object') return result;
  const projected = { ...result } as Record<string, unknown>;
  for (const field of ['totalAmountCents', 'depositAmountCents', 'balanceDueCents', 'paymentStatus']) delete projected[field];
  return projected;
}
