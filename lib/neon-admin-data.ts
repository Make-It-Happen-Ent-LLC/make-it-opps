// Neon Postgres implementation of the existing DJ YS dashboard projection.
import { asc, desc, ne } from "drizzle-orm";
import { getNeonDb } from "../db/neon.ts";
import {
  auditEvents,
  automationRuns,
  bookings,
  clientGroups,
  contacts,
  contracts,
  credentials,
  events,
  guestListEntries,
  integrations,
  leads,
  leadNotes,
  musicRequests,
  packages,
  paymentSchedules,
  portalMemberships,
  proposalItems,
  proposals,
  questionnaireResponses,
  shows,
  staffMembers,
  settings,
  tasks,
  timelineItems,
  vendors,
} from "../db/neon-schema.ts";
import {
  type AdminSnapshot,
  type BookingRecord,
  type ClientRecord,
  type GuestListRecord,
  type LeadRecord,
  type PaymentRecord,
  type PortalRecord,
  type ProposalRecord,
  type ShowRecord,
} from "./domain.ts";

const asNumber = (value: number | null | undefined) => value ?? 0;
const isoNow = () => new Date().toISOString();

export async function getNeonAdminSnapshot(db: ReturnType<typeof getNeonDb> = getNeonDb()): Promise<AdminSnapshot> {
    const [
      leadRows,
      contactRows,
      eventRows,
      taskRows,
      bookingRows,
      groupRows,
      packageRows,
      proposalRows,
      proposalItemRows,
      paymentRows,
      memberRows,
      questionnaireRows,
      timelineRows,
      musicRows,
      vendorRows,
      showRows,
      guestRows,
      credentialRows,
      automationRows,
      integrationRows,
      staffRows,
      auditRows,
      settingRows,
      noteRows,
      contractRows,
    ] = await Promise.all([
      db.select().from(leads).orderBy(desc(leads.createdAt)),
      db.select().from(contacts).orderBy(desc(contacts.createdAt)),
      db.select().from(events).orderBy(asc(events.startAt)),
      db.select().from(tasks).orderBy(asc(tasks.dueAt)),
      db.select().from(bookings).orderBy(asc(bookings.eventDate)),
      db.select().from(clientGroups).orderBy(desc(clientGroups.createdAt)),
      db.select().from(packages).orderBy(asc(packages.sortOrder)),
      db.select().from(proposals).orderBy(desc(proposals.createdAt)),
      db.select().from(proposalItems).orderBy(asc(proposalItems.sortOrder), asc(proposalItems.id)),
      db.select().from(paymentSchedules).orderBy(asc(paymentSchedules.dueAt)),
      db.select().from(portalMemberships),
      db.select().from(questionnaireResponses),
      db.select().from(timelineItems),
      db.select().from(musicRequests),
      db.select().from(vendors),
      db.select().from(shows).orderBy(asc(shows.startsAt)),
      db.select().from(guestListEntries),
      db.select().from(credentials).orderBy(asc(credentials.sortOrder)),
      db.select().from(automationRuns).orderBy(desc(automationRuns.createdAt)),
      db.select().from(integrations).orderBy(asc(integrations.key)),
      db.select().from(staffMembers).orderBy(asc(staffMembers.displayName)),
      db.select().from(auditEvents).where(ne(auditEvents.entityType,"conversion")).orderBy(desc(auditEvents.createdAt), desc(auditEvents.id)),
      db.select().from(settings),
      db.select().from(leadNotes).orderBy(desc(leadNotes.createdAt), desc(leadNotes.id)),
      db.select({id:contracts.id,bookingId:contracts.bookingId}).from(contracts).orderBy(desc(contracts.id)),
    ]);

    const contactsById = new Map(contactRows.map((row) => [row.id, row]));
    const groupsById = new Map(groupRows.map((row) => [row.id, row]));
    const packagesById = new Map(packageRows.map((row) => [row.id, row]));
    const savedScopeByProposal = new Map<number, string>();
    for (const item of proposalItemRows) {
      if (!savedScopeByProposal.has(item.proposalId)) savedScopeByProposal.set(item.proposalId, item.label);
    }
    const proposalByBooking = new Map(proposalRows.filter((row) => row.bookingId).map((row) => [row.bookingId!, row]));
    const leadsById = new Map(leadRows.map((row) => [row.id, row]));
    const bookingsById = new Map(bookingRows.map((row) => [row.id, row]));

    const leadRecords: LeadRecord[] = leadRows.map((row) => {
      const contact = row.contactId ? contactsById.get(row.contactId) : undefined;
      const name = contact
        ? [contact.firstName, contact.lastName].filter(Boolean).join(" ")
        : `Lead #${row.id}`;
      return {
        id: row.id,
        contactId: row.contactId,
        name,
        email: contact?.email ?? "",
        phone: contact?.phone ?? null,
        company: contact?.company ?? null,
        eventType: row.eventType,
        eventDate: row.eventDate,
        venue: row.venue,
        city: row.city,
        guestCount: row.guestCount,
        budgetRange: row.budgetRange,
        message: row.message,
        internalNotes: noteRows.filter((note) => note.leadId === row.id).map(({ id, body, authorEmail, createdAt }) => ({ id, body, authorEmail, createdAt })),
        source: row.source,
        stage: row.stage,
        priority: row.priority,
        estimatedValue: row.estimatedValue,
        ownerEmail: row.ownerEmail,
        nextActionAt: row.nextActionAt,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      };
    });

    const clients: ClientRecord[] = groupRows.map((group) => {
      const primary = group.primaryContactId ? contactsById.get(group.primaryContactId) : undefined;
      const groupBookings = bookingRows.filter((row) => row.clientGroupId === group.id);
      const nextBooking = [...groupBookings].sort((a, b) => a.eventDate.localeCompare(b.eventDate))[0];
      const portalMembers = memberRows.filter((row) => row.clientGroupId === group.id).length;
      const bookingIds = new Set(groupBookings.map((row) => row.id));
      const totalPlanningItems =
        timelineRows.filter((row) => bookingIds.has(row.bookingId)).length +
        questionnaireRows.filter((row) => bookingIds.has(row.bookingId)).length;
      const completedPlanningItems =
        timelineRows.filter((row) => bookingIds.has(row.bookingId) && row.status === "complete").length +
        questionnaireRows.filter((row) => bookingIds.has(row.bookingId) && row.status === "submitted").length;
      return {
        id: group.id,
        name: group.name,
        eventType: group.eventType,
        status: group.status,
        primaryEmail: primary?.email ?? null,
        eventDate: nextBooking?.eventDate ?? null,
        portalMembers,
        planningProgress:
          totalPlanningItems === 0 ? 0 : Math.round((completedPlanningItems / totalPlanningItems) * 100),
      };
    });

    const bookingsData: BookingRecord[] = bookingRows.map((row) => {
      const group = row.clientGroupId ? groupsById.get(row.clientGroupId) : undefined;
      const pkg = row.packageId ? packagesById.get(row.packageId) : undefined;
      const bookedProposal = proposalByBooking.get(row.id);
      const portal = clients.find((client) => client.id === row.clientGroupId);
      return {
        id: row.id,
        clientName: group?.name ?? `Booking #${row.id}`,
        eventType: group?.eventType ?? "Event",
        eventDate: row.eventDate,
        venue: row.venue,
        status: row.status,
        contractStatus: row.contractStatus,
        contractId: contractRows.find(c=>c.bookingId===row.id)?.id ?? null,
        paymentStatus: row.paymentStatus,
        totalAmountCents: row.totalAmountCents,
        depositAmountCents: row.depositAmountCents,
        balanceDueCents: row.balanceDueCents,
        packageName: (bookedProposal ? savedScopeByProposal.get(bookedProposal.id) : undefined) ?? pkg?.name ?? null,
        portalCompletion: portal?.planningProgress ?? 0,
      };
    });

    const proposalData: ProposalRecord[] = proposalRows.map((row) => {
      const lead = row.leadId ? leadsById.get(row.leadId) : undefined;
      const contact = lead?.contactId ? contactsById.get(lead.contactId) : undefined;
      const booking = row.bookingId ? bookingsById.get(row.bookingId) : undefined;
      const group = booking?.clientGroupId ? groupsById.get(booking.clientGroupId) : undefined;
      const pkg = row.packageId ? packagesById.get(row.packageId) : undefined;
      return {
        id: row.id,
        leadId: row.leadId,
        clientName:
          group?.name ??
          (contact ? [contact.firstName, contact.lastName].filter(Boolean).join(" ") : `Proposal #${row.id}`),
        packageName: savedScopeByProposal.get(row.id) ?? pkg?.name ?? null,
        status: row.status,
        totalAmountCents: row.totalAmountCents,
        expiresAt: row.expiresAt,
        sentAt: row.sentAt,
        viewedAt: row.viewedAt,
        acceptedAt: row.acceptedAt,
        publicToken: row.publicToken,
        bookingId: row.leadId ? bookingRows.find((booking) => booking.leadId === row.leadId)?.id ?? null : null,
      };
    });

    const paymentData: PaymentRecord[] = paymentRows.map((row) => {
      const booking = bookingsById.get(row.bookingId);
      const group = booking?.clientGroupId ? groupsById.get(booking.clientGroupId) : undefined;
      return {
        id: row.id,
        bookingId: row.bookingId,
        clientName: group?.name ?? `Booking #${row.bookingId}`,
        label: row.label,
        amountCents: row.amountCents,
        dueAt: row.dueAt,
        status: row.status,
        paidAt: row.paidAt,
      };
    });

    const portals: PortalRecord[] = bookingRows.map((booking) => {
      const group = booking.clientGroupId ? groupsById.get(booking.clientGroupId) : undefined;
      const questionnaire = questionnaireRows.find((row) => row.bookingId === booking.id);
      const bookingTimeline = timelineRows.filter((row) => row.bookingId === booking.id);
      const bookingMusic = musicRows.filter((row) => row.bookingId === booking.id);
      const bookingVendors = vendorRows.filter((row) => row.bookingId === booking.id);
      const complete = bookingTimeline.filter((row) => row.status === "complete").length;
      const total = bookingTimeline.length;
      return {
        bookingId: booking.id,
        clientName: group?.name ?? `Booking #${booking.id}`,
        eventDate: booking.eventDate,
        checklistComplete: complete,
        checklistTotal: total,
        questionnaireStatus: questionnaire?.status ?? "not_started",
        timelineItems: bookingTimeline.length,
        musicRequests: bookingMusic.length,
        vendorCount: bookingVendors.length,
        unreadMessages: null,
      };
    });

    const showsData: ShowRecord[] = showRows.map((show) => {
      const entries = guestRows.filter((entry) => entry.showId === show.id);
      return {
        id: show.id,
        title: show.title,
        venue: show.venue,
        startsAt: show.startsAt,
        endsAt: show.endsAt,
        ticketUrl: show.ticketUrl,
        status: show.status,
        guestListEnabled: show.guestListEnabled,
        guestListCapacity: show.guestListCapacity,
        guestCount: entries.reduce((total, entry) => total + entry.partySize, 0),
        checkedInCount: entries
          .filter((entry) => Boolean(entry.checkedInAt))
          .reduce((total, entry) => total + entry.partySize, 0),
      };
    });

    const showTitleById = new Map(showRows.map((show) => [show.id, show.title]));
    const guestListData: GuestListRecord[] = guestRows
      .map((entry) => ({
        id: entry.id,
        showId: entry.showId,
        showTitle: showTitleById.get(entry.showId) ?? `Show #${entry.showId}`,
        name: entry.name,
        email: entry.email,
        phone: entry.phone,
        partySize: entry.partySize,
        status: entry.status,
        checkedInAt: entry.checkedInAt,
        createdAt: entry.createdAt,
      }))
      .sort((a, b) => a.showId - b.showId || a.name.localeCompare(b.name));

    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 7);
    const upcomingEvents = eventRows.filter(
      (event) => new Date(event.endAt) >= now && !['canceled', 'cancelled'].includes(event.status.toLowerCase()),
    ).length;
    const newLeads = leadRows.filter(
      (lead) => new Date(lead.createdAt) >= sevenDaysAgo && lead.stage !== "lost",
    ).length;
    const pipelineValue = leadRows
      .filter((lead) => !["lost", "completed"].includes(lead.stage))
      .reduce((total, lead) => total + asNumber(lead.estimatedValue), 0);
    const collectedRevenue = paymentRows
      .filter((payment) => payment.status === "paid")
      .reduce((total, payment) => total + payment.amountCents, 0) / 100;
    const outstandingBalance = paymentRows
      .filter((payment) => ["pending", "processing", "overdue"].includes(payment.status))
      .reduce((total, payment) => total + payment.amountCents, 0) / 100;
    const portalAverage = clients.length
      ? Math.round(clients.reduce((total, client) => total + client.planningProgress, 0) / clients.length)
      : 0;
    const responseSlaSetting = settingRows.find((setting) => setting.key === 'business.response_sla');
    let responseSlaMinutes = 60;
    if (responseSlaSetting) {
      try {
        const parsed = JSON.parse(responseSlaSetting.valueJson) as { minutes?: unknown };
        const configured = Number(parsed.minutes);
        if (Number.isFinite(configured) && configured > 0 && configured <= 24 * 60) responseSlaMinutes = Math.round(configured);
      } catch {
        // Keep the conservative one-hour default when the stored setting is malformed.
      }
    }

    return {
      generatedAt: isoNow(),
      storageMode: "neon",
      metrics: {
        newLeads,
        upcomingEvents,
        openTasks: taskRows.filter((task) => task.status !== "complete").length,
        pipelineValue,
        collectedRevenue,
        outstandingBalance,
        responseSlaMinutes,
        portalCompletion: portalAverage,
      },
      leads: leadRecords,
      events: eventRows.map((row) => ({
        id: row.id,
        kind: row.kind,
        title: row.title,
        startAt: row.startAt,
        endAt: row.endAt,
        timezone: row.timezone,
        location: row.location,
        status: row.status,
        leadId: row.leadId,
        bookingId: row.bookingId,
        notes: row.notes,
      })),
      tasks: taskRows.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description,
        status: row.status,
        priority: row.priority,
        dueAt: row.dueAt,
        assigneeEmail: row.assigneeEmail,
        leadId: row.leadId,
        bookingId: row.bookingId,
      })),
      bookings: bookingsData,
      proposals: proposalData,
      clients,
      packages: packageRows.map((row) => ({
        id: row.id,
        name: row.name,
        audience: row.audience,
        description: row.description,
        baseAmountCents: row.baseAmountCents,
        active: row.active,
      })),
      payments: paymentData,
      portals,
      shows: showsData,
      guestList: guestListData,
      credentials: credentialRows.map((row) => ({
        id: row.id,
        name: row.name,
        credentialType: row.credentialType,
        relationshipLabel: row.relationshipLabel,
        evidenceStatus: row.evidenceStatus,
        rightsStatus: row.rightsStatus,
        publicStatus: row.publicStatus,
        reviewedAt: row.reviewedAt,
      })),
      automations: automationRows.map((row) => ({
        id: row.id,
        automationKey: row.automationKey,
        status: row.status,
        entityType: row.entityType,
        entityId: row.entityId,
        scheduledAt: row.scheduledAt,
        completedAt: row.completedAt,
        error: row.error,
      })),
      integrations: integrationRows.map((row) => ({
        key: row.key,
        provider: row.provider,
        status: row.status,
        lastSyncAt: row.lastSyncAt,
        lastError: row.lastError,
      })),
      team: staffRows.map((row) => ({
        email: row.email,
        displayName: row.displayName,
        role: row.role,
        active: row.active,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      })),
      audit: auditRows.map((row) => ({
        id: row.id,
        actorEmail: row.actorEmail,
        action: row.action,
        entityType: row.entityType,
        entityId: row.entityId,
        createdAt: row.createdAt,
      })),
    };
}
