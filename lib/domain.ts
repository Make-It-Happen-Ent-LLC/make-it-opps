export type LeadStage =
  | "new"
  | "reviewing"
  | "qualified"
  | "consultation_scheduled"
  | "consultation_completed"
  | "proposal_drafting"
  | "proposal_sent"
  | "proposal_viewed"
  | "accepted"
  | "contract_pending"
  | "deposit_pending"
  | "confirmed"
  | "planning"
  | "final_review"
  | "completed"
  | "review_requested"
  | "referral_requested"
  | "nurture"
  | "lost";

export type AdminView =
  | "overview"
  | "calendar"
  | "leads"
  | "reports"
  | "team"
  | "bookings"
  | "proposals"
  | "clients"
  | "portal"
  | "live"
  | "assets"
  | "content"
  | "automations"
  | "settings";

export type LeadRecord = {
  id: number;
  contactId: number | null;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  eventType: string;
  eventDate: string | null;
  venue: string | null;
  city: string | null;
  guestCount: number | null;
  budgetRange: string | null;
  message: string | null;
  internalNotes?: Array<{ id: number; body: string; authorEmail: string; createdAt: string }>;
  source: string;
  stage: LeadStage | string;
  priority: string;
  estimatedValue: number | null;
  ownerEmail: string | null;
  nextActionAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CalendarEventRecord = {
  id: number;
  kind: string;
  title: string;
  startAt: string;
  endAt: string;
  timezone: string;
  location: string | null;
  status: string;
  leadId: number | null;
  bookingId: number | null;
  notes: string | null;
};

export type TaskRecord = {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueAt: string | null;
  assigneeEmail: string | null;
  leadId: number | null;
  bookingId: number | null;
};

export type BookingRecord = {
  id: number;
  clientName: string;
  eventType: string;
  eventDate: string;
  venue: string | null;
  status: string;
  contractStatus: string;
  contractId?: number | null;
  paymentStatus?: string;
  totalAmountCents?: number;
  depositAmountCents?: number;
  balanceDueCents?: number;
  packageName: string | null;
  portalCompletion: number;
};

export type ProposalRecord = {
  id: number;
  leadId: number | null;
  bookingId?: number | null;
  clientName: string;
  packageName: string | null;
  status: string;
  totalAmountCents: number;
  expiresAt: string | null;
  sentAt: string | null;
  viewedAt: string | null;
  acceptedAt: string | null;
  publicToken: string | null;
};

export type ClientRecord = {
  id: number;
  name: string;
  eventType: string;
  status: string;
  primaryEmail: string | null;
  eventDate: string | null;
  portalMembers: number;
  planningProgress: number;
};

export type PackageRecord = {
  id: number;
  name: string;
  audience: string;
  description: string;
  baseAmountCents: number;
  active: number;
};

export type PaymentRecord = {
  id: number;
  bookingId: number;
  clientName: string;
  label: string;
  amountCents: number;
  dueAt: string;
  status: string;
  paidAt: string | null;
};

export type PortalRecord = {
  bookingId: number;
  clientName: string;
  eventDate: string;
  checklistComplete: number;
  checklistTotal: number;
  questionnaireStatus: string;
  timelineItems: number;
  musicRequests: number;
  vendorCount: number;
  unreadMessages: number | null;
};

export type ShowRecord = {
  id: number;
  title: string;
  venue: string;
  startsAt: string;
  endsAt: string | null;
  ticketUrl: string | null;
  status: string;
  guestListEnabled: number;
  guestListCapacity: number | null;
  guestCount: number;
  checkedInCount: number;
};

export type GuestListRecord = {
  id: number;
  showId: number;
  showTitle: string;
  name: string;
  email: string;
  phone: string | null;
  partySize: number;
  status: string;
  checkedInAt: string | null;
  createdAt: string;
};

export type CredentialRecord = {
  id: number;
  name: string;
  credentialType: string;
  relationshipLabel: string;
  evidenceStatus: string;
  rightsStatus: string;
  publicStatus: string;
  reviewedAt: string | null;
};

export type AutomationRecord = {
  id: number;
  automationKey: string;
  status: string;
  entityType: string | null;
  entityId: string | null;
  scheduledAt: string | null;
  completedAt: string | null;
  error: string | null;
};

export type IntegrationRecord = {
  key: string;
  provider: string;
  status: string;
  lastSyncAt: string | null;
  lastError: string | null;
};

export type StaffRecord = {
  email: string;
  displayName: string;
  role: string;
  active: number;
  createdAt: string;
  updatedAt: string;
};

export type AuditRecord = {
  id: number;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
};

export type AdminSnapshot = {
  generatedAt: string;
  storageMode: "d1" | "neon" | "demo-fallback";
  storageError?: string;
  metrics: {
    newLeads: number;
    upcomingEvents: number;
    openTasks: number;
    pipelineValue: number;
    collectedRevenue: number;
    outstandingBalance: number;
    responseSlaMinutes: number;
    portalCompletion: number;
  };
  leads: LeadRecord[];
  events: CalendarEventRecord[];
  tasks: TaskRecord[];
  bookings: BookingRecord[];
  proposals: ProposalRecord[];
  clients: ClientRecord[];
  packages: PackageRecord[];
  payments: PaymentRecord[];
  portals: PortalRecord[];
  shows: ShowRecord[];
  guestList: GuestListRecord[];
  credentials: CredentialRecord[];
  automations: AutomationRecord[];
  integrations: IntegrationRecord[];
  team: StaffRecord[];
  audit: AuditRecord[];
};

export const leadStageLabels: Record<string, string> = {
  new: "New",
  reviewing: "Reviewing",
  qualified: "Qualified",
  consultation_scheduled: "Consultation scheduled",
  consultation_completed: "Consultation completed",
  proposal_drafting: "Proposal drafting",
  proposal_sent: "Proposal sent",
  proposal_viewed: "Proposal viewed",
  accepted: "Accepted",
  contract_pending: "Contract pending",
  deposit_pending: "Deposit pending",
  confirmed: "Confirmed",
  planning: "Planning",
  final_review: "Final review",
  completed: "Completed",
  review_requested: "Review requested",
  referral_requested: "Referral requested",
  nurture: "Nurture",
  lost: "Lost",
};
