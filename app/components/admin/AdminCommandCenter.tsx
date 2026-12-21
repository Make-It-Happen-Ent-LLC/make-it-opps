'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRight,
  BarChart3,
  BellRing,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CreditCard,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  HeartHandshake,
  Images,
  LayoutDashboard,
  ListTodo,
  Menu,
  Music2,
  PanelsTopLeft,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Send,
  Settings,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Upload,
  UserCog,
  UserRoundCheck,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { DocumentUploader } from '@/app/components/admin/DocumentUploader';
import {
  leadStageLabels,
  type AdminSnapshot,
  type AdminView,
  type CalendarEventRecord,
  type LeadRecord,
} from '@/lib/domain';
import { canExportAdminKind, hasStaffCapability, type AdminExportKind } from '@/lib/authorization';
import { BUSINESS_TIME_ZONE, businessDateKey, businessDateTimeToIso, dateForBusinessDisplay } from '@/lib/business-time';

const navItems: Array<{ view: AdminView; href: string; label: string; icon: typeof LayoutDashboard }> = [
  { view: 'overview', href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { view: 'calendar', href: '/admin/calendar', label: 'Calendar', icon: CalendarDays },
  { view: 'leads', href: '/admin/leads', label: 'Leads & CRM', icon: Users },
  { view: 'reports', href: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { view: 'team', href: '/admin/team', label: 'Team', icon: UserCog },
  { view: 'bookings', href: '/admin/bookings', label: 'Bookings', icon: BriefcaseBusiness },
  { view: 'proposals', href: '/admin/proposals', label: 'Proposals', icon: FileText },
  { view: 'clients', href: '/admin/clients', label: 'Clients', icon: HeartHandshake },
  { view: 'portal', href: '/admin/portal', label: 'Client portal', icon: PanelsTopLeft },
  { view: 'live', href: '/admin/live', label: 'Live & guest list', icon: Radio },
  { view: 'assets', href: '/admin/assets', label: 'Asset library', icon: Images },
  { view: 'content', href: '/admin/content', label: 'Claims & content', icon: ShieldCheck },
  { view: 'automations', href: '/admin/automations', label: 'Automations', icon: Workflow },
  { view: 'settings', href: '/admin/settings', label: 'Settings', icon: Settings },
];

const navGroups: Array<{ label: string; views: AdminView[] }> = [
  { label: 'Daily desk', views: ['overview', 'calendar', 'leads', 'reports'] },
  { label: 'Events & clients', views: ['proposals', 'bookings', 'clients', 'portal', 'live'] },
  { label: 'Workspace', views: ['assets', 'content', 'automations', 'team', 'settings'] },
];

const viewGuides: Record<AdminView, { description: string; help: string }> = {
  overview: { description: 'Your schedule, next actions, and client progress at a glance.', help: 'Start with your next events and open tasks. Review new inquiries in Leads & CRM, then follow proposals, bookings, and client planning from the navigation.' },
  calendar: { description: 'One schedule for consultations, holds, bookings, and shows.', help: 'Use Add event to record a date or block time. Tentative events and holds are different from confirmed bookings. Use the month controls to browse dates, or download the private ICS feed for your calendar app.' },
  leads: { description: 'Turn availability requests into clear next steps.', help: 'Search or filter inquiries, then select a name to review contact details and add internal notes. Update the stage as the conversation progresses. Drafting a proposal requires a lead and an active priced package in Settings.' },
  reports: { description: 'See where inquiries come from and what needs attention.', help: 'Reports summarize the records in this workspace. Use source categories and the stage and record summary to review your pipeline, then check operating risks for overdue next actions, payments, or provider errors. Financial detail depends on your role.' },
  team: { description: 'Give each teammate the access their job needs.', help: 'The owner can add staff, choose their role, and deactivate access. Use the user ID and verified email from Neon Auth; email alone never grants access. Review the role guide before granting access.' },
  bookings: { description: 'Track each event from agreement through the final detail.', help: 'Review contract, payment, and planning status together. Change the booking stage as work progresses. Payment amounts and confirmed payment states come from trusted records and external payment reconciliation.' },
  proposals: { description: 'Prepare event scopes and follow the client’s response.', help: 'Choose a lead and an active priced package to create a draft. Review its scope and price, then enable the response link when ready to share it. Enabling the link does not send an email.' },
  clients: { description: 'Find the people, event dates, and planning progress behind every booking.', help: 'Each client group keeps the event’s contacts together. Open Portal operations to review their planning checklist and manage invited members. Each member sees only what their role allows.' },
  portal: { description: 'Help clients finish planning and manage who can take part.', help: 'Review each booking’s checklist, timeline, music, and questionnaire progress. Invite or revoke members when your role allows it. Use Private file operations to upload a document to the correct booking and visibility level.' },
  live: { description: 'Manage live shows, guest-list requests, and check-in.', help: 'Add a show with its date, venue, and guest-list settings. Review its public page, then use the door roster to check in each party. Undo check-in is available if you make a mistake.' },
  assets: { description: 'Review brand files, public clips, and your private media archive.', help: 'Public motion files are separate from the protected review vault. The private intake accepts the supported supplied files. Uploading a private file does not publish it or grant usage rights.' },
  content: { description: 'Keep public credentials backed by evidence and usage rights.', help: 'Review evidence, rights, and review status for each credential. These choices record approval decisions; they do not directly publish a website change. Public pages use a separately curated selection.' },
  automations: { description: 'Check what background workflows have run and where they need help.', help: 'Review each recorded workflow’s status, last run, and error details. A configured workflow is not proof of a successful provider run. Use Settings to review the relevant integration and its live health checks.' },
  settings: { description: 'Manage packages, connected services, and system checks.', help: 'Set up an active priced package before drafting proposals. Integration rows show configuration, while System health checks the live connection. The audit history records changes and who made them.' },
};

const exportKindByView: Partial<Record<AdminView, AdminExportKind>> = {
  calendar: 'events', leads: 'leads', reports: 'leads', team: 'team',
  bookings: 'bookings', clients: 'clients', portal: 'clients',
  live: 'guest-list', settings: 'audit',
};

const workflowStages = ['new', 'reviewing', 'qualified', 'consultation_scheduled', 'proposal_sent', 'accepted', 'contract_pending', 'confirmed', 'planning', 'completed'];
const allLeadStages = Object.keys(leadStageLabels);
const publicReels = ['01', '07', '14', '17'];
const identityAssets = [
  { src: '/media/ys-monogram-gold.webp', label: 'DJ YS / Gold' },
  { src: '/media/ys-monogram-black.webp', label: 'DJ YS / Black' },
  { src: '/media/make-it-happen-gold.webp', label: 'Make It Happen / Gold' },
  { src: '/media/make-it-happen-chrome.webp', label: 'Make It Happen / Chrome' },
];
const formatMoney = (dollars: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(dollars);
const formatCents = (cents: number) => formatMoney(cents / 100);
const formatDate = (value: string | null, options?: Intl.DateTimeFormatOptions) => value ? new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TIME_ZONE, ...(options ?? { month: 'short', day: 'numeric', year: 'numeric' }) }).format(dateForBusinessDisplay(value)) : '—';
const formatTime = (value: string | null) => value ? new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TIME_ZONE, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(dateForBusinessDisplay(value)) : '—';
const currentCalendarMonth = () => { const date = new Date(`${businessDateKey(new Date())}T12:00:00Z`); date.setUTCDate(1); return date; };
const statusClass = (value: string) => `status-pill status-${value.toLowerCase().replaceAll('_', '-').replaceAll(' ', '-')}`;
const healthClass = (value: string) => `health-dot health-${value.toLowerCase().replaceAll('_', '-')}`;

function SectionHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <header className="admin-section-header"><div><h2>{title}</h2>{description ? <p>{description}</p> : null}</div>{action}</header>;
}

function MetricCard({ label, value, detail, icon: Icon, tone = 'purple' }: { label: string; value: string; detail: string; icon: typeof TrendingUp; tone?: 'purple' | 'lime' | 'gold' | 'blue' }) {
  return <article className={`metric-card metric-${tone}`}><div className="metric-icon"><Icon aria-hidden="true" /></div><p>{label}</p><strong>{value}</strong><span>{detail}</span></article>;
}

function EmptyState({ icon: Icon = CircleAlert, title, body, action }: { icon?: typeof CircleAlert; title: string; body: string; action?: ReactNode }) {
  return <div className="admin-empty"><Icon aria-hidden="true" /><strong>{title}</strong><p>{body}</p>{action ? <div className="empty-action">{action}</div> : null}</div>;
}

function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`admin-panel ${className}`}>{children}</section>;
}

function Progress({ value }: { value: number }) {
  return <div className="progress-track" aria-label={`${value}% complete`}><span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
}

type Command = Record<string, unknown> & { type: string };
type ModalState = null | 'event' | 'task' | 'booking' | 'proposal' | 'show' | 'package' | 'invite' | 'revoke' | 'staff' | 'payment' | 'contract';

export function AdminCommandCenter({ view, user }: { view: AdminView; user: { displayName: string; email: string; role: string } }) {
  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const mutationPending = useRef(false);
  const pendingKeys = useRef(new Map<string, string>());
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const sidebarToggleRef = useRef<HTMLButtonElement>(null);
  const sidebarCloseRef = useRef<HTMLButtonElement>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);
  const [editingPackageId, setEditingPackageId] = useState<number | null>(null);
  const [editingShowId, setEditingShowId] = useState<number | null>(null);
  const openModal = (next: ModalState) => { if (next !== 'package') setEditingPackageId(null); if (next !== 'show') setEditingShowId(null); setModal(next); };

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/snapshot', { cache: 'no-store' });
      const data = await response.json() as { snapshot?: AdminSnapshot; error?: string };
      if (!response.ok || !data.snapshot) throw new Error(data.error ?? 'Command Center data is unavailable.');
      setSnapshot(data.snapshot);
      setSelectedLeadId((current) => data.snapshot?.leads.some((lead) => lead.id === current) ? current : data.snapshot?.leads[0]?.id ?? null);
    } catch (loadError) {
      setSnapshot(null);
      setError(loadError instanceof Error ? loadError.message : 'Command Center data is unavailable.');
    } finally {
      setLoading(false);
    }
  };

  // Initial remote hydration is intentionally initiated once on mount.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);

  useEffect(() => {
    const sidebar = sidebarRef.current;
    const media = window.matchMedia('(max-width: 900px)');
    if (!sidebarOpen || !sidebar || !media.matches) return;
    const previousOverflow = document.body.style.overflow;
    const toggle = sidebarToggleRef.current;
    document.body.style.overflow = 'hidden';
    sidebarCloseRef.current?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); setSidebarOpen(false); return; }
      if (event.key !== 'Tab') return;
      const controls = [...sidebar.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((element) => element.offsetParent !== null);
      const first = controls[0], last = controls.at(-1);
      if (!first || !last) return;
      if (!sidebar.contains(document.activeElement) || (!event.shiftKey && document.activeElement === last)) { event.preventDefault(); first.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    };
    const resized = () => { if (!media.matches) setSidebarOpen(false); };
    document.addEventListener('keydown', keydown);
    media.addEventListener('change', resized);
    return () => {
      document.removeEventListener('keydown', keydown);
      media.removeEventListener('change', resized);
      document.body.style.overflow = previousOverflow;
      toggle?.focus();
    };
  }, [sidebarOpen]);

  const runCommand = async (command: Command, successMessage: string) => {
    if (!snapshot || mutationPending.current) return false;
    mutationPending.current = true;
    setWorking(true);
    setError('');
    setNotice('');
    try {
      const fingerprint = JSON.stringify(command);
      const submissionKey = pendingKeys.current.get(fingerprint) ?? crypto.randomUUID();
      pendingKeys.current.set(fingerprint, submissionKey);
      const response = await fetch('/api/admin/command', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...command, submissionKey }) });
      const data = await response.json() as { ok?: boolean; snapshot?: AdminSnapshot; refreshRequired?: boolean; error?: string };
      if (!response.ok || !data.ok) throw new Error(data.error ?? 'The action failed.');
      pendingKeys.current.delete(fingerprint);
      if (data.snapshot) setSnapshot(data.snapshot);
      setNotice(data.refreshRequired ? `${successMessage} Refresh to load the latest records.` : successMessage);
      return true;
    } catch (commandError) {
      setError(commandError instanceof Error ? commandError.message : 'The action failed.');
      return false;
    } finally {
      mutationPending.current = false;
      setWorking(false);
    }
  };

  const currentNav = navItems.find((item) => item.view === view) ?? navItems[0];
  const currentGuide = viewGuides[view] ?? viewGuides.overview;
  const exportKind = exportKindByView[view];

  return <div className="command-center">
    <a className="admin-skip-link" href="#admin-main" inert={Boolean(modal) || sidebarOpen}>Skip to workspace</a>
    {sidebarOpen ? <button className="sidebar-scrim" type="button" tabIndex={-1} aria-hidden="true" onClick={() => setSidebarOpen(false)} /> : null}
    <aside ref={sidebarRef} id="admin-navigation" role={sidebarOpen ? 'dialog' : undefined} aria-modal={sidebarOpen ? true : undefined} aria-label={sidebarOpen ? 'Workspace navigation' : undefined} inert={Boolean(modal)} className={`command-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
      <div className="command-brand"><div><span>DJ</span><b>YS</b></div><small>THE PRIVATE WORKSPACE</small></div>
      <button ref={sidebarCloseRef} className="sidebar-close" type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}><X aria-hidden="true" /></button>
      <nav aria-label="DJ YS administration">
        {navGroups.map((group) => <div className="command-nav-group" key={group.label}><p>{group.label}</p>{group.views.map((itemView) => {
          const item = navItems.find((entry) => entry.view === itemView)!;
          const Icon = item.icon;
          return <Link key={item.view} href={item.href} aria-current={view === item.view ? 'page' : undefined} title={viewGuides[item.view].description} className={view === item.view ? 'is-active' : ''} onClick={() => setSidebarOpen(false)}><Icon aria-hidden="true" /><span>{item.label}</span></Link>;
        })}</div>)}
        {hasStaffCapability(user.role, 'snapshot.sales') ? <div className="command-nav-group"><p>Sales research</p><Link href="/admin/lead-finder" onClick={() => setSidebarOpen(false)}><Search aria-hidden="true" /><span>Lead finder</span></Link></div> : null}
      </nav>
      <div className="sidebar-system"><span className={`system-dot ${loading ? 'is-loading' : snapshot ? 'is-ready' : 'is-offline'}`} aria-hidden="true" /><div><strong>{loading ? 'Loading records' : snapshot ? 'Records loaded' : 'Connection unavailable'}</strong><small>Private · {user.role} access</small></div></div>
      <Link className="sidebar-public-link" href="/">View public website <ArrowUpRight aria-hidden="true" /></Link>
    </aside>

    <main id="admin-main" className="command-main" tabIndex={-1} inert={Boolean(modal) || sidebarOpen}>
      <header className="command-toolbar">
        <div className="toolbar-title"><button ref={sidebarToggleRef} className="sidebar-toggle" type="button" aria-label="Open navigation" aria-controls="admin-navigation" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)}><Menu aria-hidden="true" /></button><div><span>DJ YS / PRIVATE WORKSPACE</span><h1>{currentNav.label}</h1><p>{currentGuide.description}</p></div></div>
        <div className="toolbar-actions">
          {hasStaffCapability(user.role, 'snapshot.sales') ? <Link className="admin-button subtle" href="/admin/realtime"><Radio aria-hidden="true" /> Live inquiries</Link> : null}
          {hasStaffCapability(user.role, 'snapshot.sales') ? <Link className="admin-button subtle" href="/admin/lead-finder">Lead finder</Link> : null}
          {hasStaffCapability(user.role, 'snapshot.sales') || hasStaffCapability(user.role, 'task.write') ? <Link className="admin-button subtle" href="/admin/eve"><Sparkles aria-hidden="true" /> Eve Ops</Link> : null}
          <button className="icon-control" type="button" aria-label="Refresh workspace data" title="Refresh workspace data" onClick={() => void load()} disabled={loading}><RefreshCw aria-hidden="true" className={loading ? 'is-spinning' : ''} /></button>
          {exportKind && canExportAdminKind(user.role, exportKind) ? <a className="admin-button subtle" href={`/api/admin/export?kind=${exportKind}`}><Download aria-hidden="true" /> Export {exportKind.replace('-', ' ')}</a> : null}
          <div className="admin-user"><span>{user.displayName.slice(0, 1).toUpperCase()}</span><div><strong>{user.displayName}</strong><small>{user.role}</small></div></div>
        </div>
      </header>

      <div className="command-content" aria-busy={loading || working}>
        <details className="workspace-guide"><summary>How to use {currentNav.label.toLowerCase()}</summary><p>{currentGuide.help}</p></details>
        {working ? <div className="workspace-saving" role="status"><RefreshCw aria-hidden="true" className="is-spinning" /> Saving your change…</div> : null}
        {notice ? <div className="admin-notice" role="status"><CheckCircle2 aria-hidden="true" />{notice}<button type="button" aria-label="Dismiss" onClick={() => setNotice('')}><X aria-hidden="true" /></button></div> : null}
        {error ? <div className="admin-error" role="alert"><CircleAlert aria-hidden="true" />{error}<button type="button" aria-label="Dismiss" onClick={() => setError('')}><X aria-hidden="true" /></button></div> : null}
        {loading ? <LoadingView /> : snapshot ? <AdminViewRouter view={view} snapshot={snapshot} runCommand={runCommand} setModal={openModal} selectedLeadId={selectedLeadId} setSelectedLeadId={setSelectedLeadId} working={working} userRole={user.role} editPackage={(id) => { setEditingPackageId(id); setModal('package'); }} editShow={(id) => { setEditingShowId(id); setModal('show'); }} /> : <div className="admin-unavailable"><CircleAlert aria-hidden="true" /><h2>Dashboard unavailable</h2><p>The data store could not be reached. No changes were made. Try refreshing when the connection is restored.</p><button className="admin-button" type="button" onClick={() => void load()}><RefreshCw aria-hidden="true" /> Retry connection</button></div>}
      </div>
    </main>

    {snapshot && modal ? <CommandModal modal={modal} snapshot={snapshot} initialLeadId={selectedLeadId} editingPackageId={editingPackageId} editingShowId={editingShowId} close={() => { setModal(null); setEditingPackageId(null); setEditingShowId(null); }} runCommand={async (command, message) => { const saved = await runCommand(command, message); if (saved) { setModal(null); setEditingPackageId(null); setEditingShowId(null); } return saved; }} working={working} error={error} /> : null}
  </div>;
}

function LoadingView() {
  return <div className="admin-loading" role="status"><span /><strong>Loading your workspace…</strong></div>;
}

function AdminViewRouter({ view, snapshot, runCommand, setModal, selectedLeadId, setSelectedLeadId, working, userRole, editPackage, editShow }: {
  editPackage: (id: number) => void;
  editShow: (id: number) => void;
  view: AdminView;
  snapshot: AdminSnapshot;
  runCommand: (command: Command, successMessage: string) => Promise<boolean>;
  setModal: (modal: ModalState) => void;
  selectedLeadId: number | null;
  setSelectedLeadId: (id: number | null) => void;
  working: boolean;
  userRole: string;
}) {
  const canViewFinance = hasStaffCapability(userRole, 'snapshot.finance');
  if (view === 'calendar') return <CalendarView snapshot={snapshot} setModal={setModal} />;
  if (view === 'leads') return <LeadsView snapshot={snapshot} runCommand={runCommand} setModal={setModal} selectedLeadId={selectedLeadId} setSelectedLeadId={setSelectedLeadId} working={working} />;
  if (view === 'reports') return <ReportsView snapshot={snapshot} canViewFinance={canViewFinance} />;
  if (view === 'team') return <TeamView snapshot={snapshot} runCommand={runCommand} setModal={setModal} working={working} userRole={userRole} />;
  if (view === 'bookings') return <BookingsView snapshot={snapshot} runCommand={runCommand} setModal={setModal} working={working} canViewFinance={canViewFinance} />;
  if (view === 'proposals') return <ProposalsView snapshot={snapshot} runCommand={runCommand} setModal={setModal} working={working} startBooking={hasStaffCapability(userRole, 'booking.create') ? (leadId) => { setSelectedLeadId(leadId); setModal('booking'); } : undefined} />;
  if (view === 'clients') return <ClientsView snapshot={snapshot} />;
  if (view === 'portal') return <PortalOperationsView snapshot={snapshot} setModal={setModal} userRole={userRole} />;
  if (view === 'live') return <LiveView snapshot={snapshot} setModal={setModal} runCommand={runCommand} working={working} editShow={editShow} />;
  if (view === 'assets') return <AssetLibraryView />;
  if (view === 'content') return <ContentView snapshot={snapshot} runCommand={runCommand} working={working} />;
  if (view === 'automations') return <AutomationsView snapshot={snapshot} runCommand={runCommand} working={working} canRun={hasStaffCapability(userRole,'automation.manage')} />;
  if (view === 'settings') return <SettingsView snapshot={snapshot} runCommand={runCommand} setModal={setModal} working={working} editPackage={editPackage} />;
  return <OverviewView snapshot={snapshot} runCommand={runCommand} setModal={setModal} working={working} />;
}

function OverviewView({ snapshot, runCommand, setModal, working }: { snapshot: AdminSnapshot; runCommand: (command: Command, successMessage: string) => Promise<boolean>; setModal: (modal: ModalState) => void; working: boolean }) {
  const upcoming = [...snapshot.events].filter((event) => new Date(event.endAt) >= new Date()).sort((a, b) => a.startAt.localeCompare(b.startAt)).slice(0, 6);
  const [showAllTasks, setShowAllTasks] = useState(false);
  const openTasks = snapshot.tasks.filter((task) => task.status !== 'complete');
  const visibleTasks = showAllTasks ? openTasks : openTasks.slice(0, 6);
  const pipelineStages = workflowStages.slice(0, 6);
  return <div className="overview-view">
    <nav className="workspace-flow" aria-label="Booking workflow"><span>The event journey</span><Link href="/admin/leads"><b>01</b> Review inquiries <ArrowUpRight aria-hidden="true" /></Link><Link href="/admin/proposals"><b>02</b> Prepare proposals <ArrowUpRight aria-hidden="true" /></Link><Link href="/admin/bookings"><b>03</b> Manage bookings <ArrowUpRight aria-hidden="true" /></Link><Link href="/admin/portal"><b>04</b> Plan with clients <ArrowUpRight aria-hidden="true" /></Link></nav>
    <section className="metric-grid" aria-label="Business snapshot">
      <MetricCard label="New leads" value={String(snapshot.metrics.newLeads)} detail="Availability requests from the last 7 days" icon={Users} tone="purple" />
      <MetricCard label="Pipeline value" value={formatMoney(snapshot.metrics.pipelineValue)} detail="Open qualified opportunities" icon={TrendingUp} tone="lime" />
      <MetricCard label="Upcoming events" value={String(snapshot.metrics.upcomingEvents)} detail="Consultations, holds, bookings, shows" icon={CalendarDays} tone="blue" />
      <MetricCard label="Outstanding balance" value={formatMoney(snapshot.metrics.outstandingBalance)} detail={`${formatMoney(snapshot.metrics.collectedRevenue)} collected`} icon={CreditCard} tone="gold" />
    </section>

    <div className="overview-grid wide-left">
      <Panel>
        <SectionHeader title="Next on the calendar" description="Your next six scheduled events, including holds and consultations." action={<button className="admin-button" type="button" onClick={() => setModal('event')}><Plus aria-hidden="true" /> Add event</button>} />
        <div className="schedule-list">{upcoming.length ? upcoming.map((event) => <div className="schedule-row" key={event.id}><time><strong>{formatDate(event.startAt, { weekday: 'short' })}</strong><span>{formatDate(event.startAt, { month: 'short', day: 'numeric' })}</span></time><span className={`event-mark event-${event.kind}`} /><div><strong>{event.title}</strong><span>{formatTime(event.startAt)} · {event.location ?? 'Location pending'}</span></div><span className={statusClass(event.status)}>{event.status.replaceAll('_', ' ')}</span></div>) : <EmptyState icon={CalendarDays} title="Your calendar is clear" body="Add a consultation, date hold, booked event, or private block to see what is next." action={<button className="admin-button subtle" type="button" onClick={() => setModal('event')}><Plus aria-hidden="true" /> Add your first event</button>} />}</div>
      </Panel>
      <Panel>
        <SectionHeader title="Your next actions" description={`Showing ${visibleTasks.length} of ${openTasks.length} open tasks. Check a task when it is complete.`} action={<button className="admin-button subtle" type="button" onClick={() => setModal('task')}><Plus aria-hidden="true" /> Add task</button>} />
        <div className="task-list" id="overview-open-tasks">{openTasks.length ? visibleTasks.map((task) => <label className="task-row" key={task.id}><input type="checkbox" checked={task.status === 'complete'} disabled={working} onChange={(event) => void runCommand({ type: 'task.toggle', taskId: task.id, complete: event.target.checked }, event.target.checked ? 'Task completed.' : 'Task reopened.')} /><span><strong>{task.title}</strong><small>{task.dueAt ? `Due ${formatDate(task.dueAt, { month: 'short', day: 'numeric' })} at ${formatTime(task.dueAt)}` : 'No due date'} · {task.priority}</small></span></label>) : <EmptyState icon={ListTodo} title="You are up to date" body="No open tasks. Add a follow-up or planning reminder when there is a next step to track." />}</div>
        {openTasks.length > 6 ? <button className="admin-button subtle" type="button" aria-controls="overview-open-tasks" aria-expanded={showAllTasks} onClick={() => setShowAllTasks((value) => !value)}>{showAllTasks ? 'Show first 6 tasks' : `Show all ${openTasks.length} open tasks`}</button> : null}
      </Panel>
    </div>

    <Panel>
      <SectionHeader title="Inquiry pipeline" description="The first six stages of your sales process. Open Leads & CRM to review every inquiry and update its stage." action={<Link className="text-link" href="/admin/leads">Review all leads <ArrowUpRight aria-hidden="true" /></Link>} />
      <div className="pipeline-board">{pipelineStages.map((stage) => { const stageLeads = snapshot.leads.filter((lead) => lead.stage === stage); return <section key={stage}><header><span>{leadStageLabels[stage] ?? stage}</span><b>{stageLeads.length}</b></header>{stageLeads.slice(0, 3).map((lead) => <article key={lead.id}><strong>{lead.name}</strong><span>{lead.eventType} · {lead.eventDate ? formatDate(lead.eventDate, { month: 'short', day: 'numeric' }) : 'Date pending'}</span><small>{lead.estimatedValue ? formatMoney(lead.estimatedValue) : 'Value not set'}</small></article>)}{stageLeads.length === 0 ? <p>No leads in this stage</p> : null}</section>; })}</div>
    </Panel>

    <div className="overview-grid equal">
      <Panel>
        <SectionHeader title="Client planning progress" description="Track how far each client has progressed with event planning." />
        <div className="portal-mini-list">{snapshot.clients.length ? snapshot.clients.slice(0, 5).map((client) => <div key={client.id}><div><strong>{client.name}</strong><span>{client.eventDate ? formatDate(client.eventDate) : 'No date'} · {client.portalMembers} members</span></div><b>{client.planningProgress}%</b><Progress value={client.planningProgress} /></div>) : <EmptyState icon={PanelsTopLeft} title="No client planning yet" body="Client progress appears when a booking is linked to a client group." action={<Link className="text-link" href="/admin/bookings">Review bookings <ArrowUpRight aria-hidden="true" /></Link>} />}</div>
      </Panel>
      <Panel>
        <SectionHeader title="Connected services" description="Setup status for email, calendars, and other services. Open Settings for live connection checks." action={<Link className="text-link" href="/admin/settings">Configure <ArrowUpRight aria-hidden="true" /></Link>} />
        <div className="integration-list compact">{snapshot.integrations.map((integration) => <div key={integration.key}><span className={healthClass(integration.status)} /><div><strong>{integration.provider}</strong><small>{integration.lastError ?? integration.status.replaceAll('_', ' ')}</small></div></div>)}</div>
      </Panel>
    </div>
  </div>;
}

function CalendarView({ snapshot, setModal }: { snapshot: AdminSnapshot; setModal: (modal: ModalState) => void }) {
  const [month, setMonth] = useState(currentCalendarMonth);
  const days = useMemo(() => {
    const start = new Date(month);
    start.setUTCDate(1 - start.getUTCDay());
    return Array.from({ length: 42 }, (_, index) => { const date = new Date(start); date.setUTCDate(start.getUTCDate() + index); return date; });
  }, [month]);
  const eventDateKey = (event: CalendarEventRecord) => businessDateKey(event.startAt);
  const eventsByDay = useMemo(() => { const map = new Map<string, CalendarEventRecord[]>(); snapshot.events.forEach((event) => { const key = eventDateKey(event); map.set(key, [...(map.get(key) ?? []), event]); }); return map; }, [snapshot.events]);
  return <div>
    <SectionHeader title="Event calendar" description="Record dates here, then use the private ICS feed to view them in your calendar app." action={<div className="header-actions"><Link className="admin-button subtle" href="/api/calendar/ics" prefetch={false}><Download aria-hidden="true" /> ICS feed</Link><button className="admin-button" type="button" onClick={() => setModal('event')}><Plus aria-hidden="true" /> Add event</button></div>} />
    <Panel className="calendar-panel">
      <header className="calendar-toolbar"><button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 1, 1, 12)))}><ChevronLeft aria-hidden="true" /></button><h2>{formatDate(month.toISOString(), { month: 'long', year: 'numeric' })}</h2><button type="button" aria-label="Next month" onClick={() => setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1, 12)))}><ChevronRight aria-hidden="true" /></button><button type="button" onClick={() => setMonth(currentCalendarMonth())}>Today</button></header>
      <div className="calendar-weekdays">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day}>{day}</span>)}</div>
      <div className="calendar-grid">{days.map((date) => { const key = date.toISOString().slice(0, 10); const events = eventsByDay.get(key) ?? []; const isToday = key === businessDateKey(new Date()); return <div key={key} className={`${date.getUTCMonth() === month.getUTCMonth() ? '' : 'is-outside'} ${isToday ? 'is-today' : ''}`}><time>{date.getUTCDate()}</time>{events.slice(0, 3).map((event) => <article key={event.id} className={`event-${event.kind}`} title={`${event.title} — ${formatTime(event.startAt)}`}><span>{formatTime(event.startAt)}</span><strong>{event.title}</strong></article>)}{events.length > 3 ? <small>+{events.length - 3} more</small> : null}</div>; })}</div>
    </Panel>
    <Panel>
      <SectionHeader title="All scheduled events" description="Your complete event list in Central Time, sorted by date. Holds and tentative dates are not confirmed bookings." />
      <div className="admin-table-wrap"><table className="admin-data-table"><thead><tr><th>Date</th><th>Event</th><th>Type</th><th>Location</th><th>Status</th></tr></thead><tbody>{[...snapshot.events].sort((a, b) => a.startAt.localeCompare(b.startAt)).map((event) => <tr key={event.id}><td><strong>{formatDate(event.startAt)}</strong><span>{formatTime(event.startAt)}–{formatTime(event.endAt)}</span></td><td>{event.title}</td><td>{event.kind}</td><td>{event.location ?? '—'}</td><td><span className={statusClass(event.status)}>{event.status.replaceAll('_', ' ')}</span></td></tr>)}</tbody></table></div>
    </Panel>
  </div>;
}

function LeadsView({ snapshot, runCommand, setModal, selectedLeadId, setSelectedLeadId, working }: { snapshot: AdminSnapshot; runCommand: (command: Command, successMessage: string) => Promise<boolean>; setModal: (modal: ModalState) => void; selectedLeadId: number | null; setSelectedLeadId: (id: number | null) => void; working: boolean }) {
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('');
  const filtered = snapshot.leads.filter((lead) => (!stage || lead.stage === stage) && (!search || `${lead.name} ${lead.email} ${lead.company ?? ''} ${lead.venue ?? ''}`.toLowerCase().includes(search.toLowerCase())));
  const selected = snapshot.leads.find((lead) => lead.id === selectedLeadId) ?? null;
  return <div>
    <SectionHeader title="Manage your inquiries" description="Select a name to see the details and add notes. Use Stage to record the next step." action={<button className="admin-button" type="button" disabled={!snapshot.leads.length || !snapshot.packages.some((pkg) => pkg.active)} title={!snapshot.leads.length ? 'A real lead is required first' : !snapshot.packages.some((pkg) => pkg.active) ? 'Create an active priced package in Settings first' : undefined} onClick={() => setModal('proposal')}><Plus aria-hidden="true" /> Draft proposal</button>} />
    <div className="admin-filter-bar"><label><Search aria-hidden="true" /><input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search leads" placeholder="Search name, email, company, venue" /></label><select value={stage} onChange={(event) => setStage(event.target.value)} aria-label="Filter by stage"><option value="">All stages</option>{allLeadStages.map((value) => <option key={value} value={value}>{leadStageLabels[value] ?? value}</option>)}</select><span>{filtered.length} records</span></div>
    {filtered.length ? <Panel className="flush-panel"><div className="admin-table-wrap"><table className="admin-data-table lead-table"><thead><tr><th>Lead</th><th>Event</th><th>Date / venue</th><th>Source</th><th>Value</th><th>Stage</th><th>Next action</th></tr></thead><tbody>{filtered.map((lead) => <tr key={lead.id} className={lead.id === selectedLeadId ? 'is-selected' : ''} onClick={() => setSelectedLeadId(lead.id)}><td><button className="table-lead-button" type="button" onClick={() => setSelectedLeadId(lead.id)}><strong>{lead.name}</strong><span>{lead.company ?? lead.email}</span></button></td><td>{lead.eventType}<span>{lead.guestCount ? `${lead.guestCount} guests` : 'Guest count pending'}</span></td><td>{lead.eventDate ? formatDate(lead.eventDate) : 'Date pending'}<span>{lead.venue ?? lead.city ?? 'Venue pending'}</span></td><td>{lead.source}</td><td>{lead.estimatedValue ? formatMoney(lead.estimatedValue) : '—'}</td><td><select aria-label={`Lead stage for ${lead.name}`} value={lead.stage} disabled={working} onClick={(event) => event.stopPropagation()} onChange={(event) => void runCommand({ type: 'lead.stage', leadId: lead.id, stage: event.target.value }, `${lead.name} moved to ${leadStageLabels[event.target.value] ?? event.target.value}.`)}>{allLeadStages.map((value) => <option key={value} value={value}>{leadStageLabels[value] ?? value}</option>)}</select></td><td>{lead.nextActionAt ? <><strong>{formatDate(lead.nextActionAt, { month: 'short', day: 'numeric' })}</strong><span>{formatTime(lead.nextActionAt)}</span></> : '—'}</td></tr>)}</tbody></table></div></Panel> : <EmptyState icon={Users} title={snapshot.leads.length ? 'No matching leads' : 'No leads yet'} body={snapshot.leads.length ? 'Clear the search or stage filter to see the full pipeline.' : 'Availability requests from the public website appear here. Review each inquiry before confirming a date.'} />}
    {selected ? <LeadDrawer lead={selected} close={() => setSelectedLeadId(null)} runCommand={runCommand} working={working} /> : null}
  </div>;
}

function LeadDrawer({ lead, close, runCommand, working }: { lead: LeadRecord; close: () => void; runCommand: (command: Command, successMessage: string) => Promise<boolean>; working: boolean }) {
  const addNote = async (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; const body = String(new FormData(form).get('body') ?? ''); if (!body.trim()) return; if (await runCommand({ type: 'lead.note', leadId: lead.id, body }, 'Lead note added.')) form.reset(); };
  return <aside className="lead-drawer" aria-label={`Lead details for ${lead.name}`}><header><div><small>LEAD #{lead.id}</small><h2>{lead.name}</h2><span>{lead.eventType} · {lead.stage.replaceAll('_', ' ')}</span></div><button type="button" aria-label="Close lead details" onClick={close}><X aria-hidden="true" /></button></header><div className="drawer-body"><section className="drawer-summary"><div><span>Estimated value</span><strong>{lead.estimatedValue ? formatMoney(lead.estimatedValue) : 'Not set'}</strong></div><div><span>Event date</span><strong>{lead.eventDate ? formatDate(lead.eventDate) : 'Pending'}</strong></div></section><dl><div><dt>Email</dt><dd><a href={`mailto:${lead.email}`}>{lead.email}</a></dd></div><div><dt>Phone</dt><dd>{lead.phone ? <a href={`tel:${lead.phone}`}>{lead.phone}</a> : '—'}</dd></div><div><dt>Venue</dt><dd>{lead.venue ?? '—'}</dd></div><div><dt>City</dt><dd>{lead.city ?? '—'}</dd></div><div><dt>Guests</dt><dd>{lead.guestCount ?? '—'}</dd></div><div><dt>Budget</dt><dd>{lead.budgetRange ?? '—'}</dd></div><div><dt>Owner</dt><dd>{lead.ownerEmail ?? 'Unassigned'}</dd></div><div><dt>Source</dt><dd>{lead.source}</dd></div></dl><section><h3>Inquiry notes</h3><p>{lead.message ?? 'No additional message.'}</p></section><section className="drawer-note-history" aria-label="Recent internal notes"><h3>Recent internal notes</h3>{lead.internalNotes?.length ? lead.internalNotes.map((note) => <article key={note.id}><p>{note.body}</p><small>{note.authorEmail} · <time dateTime={note.createdAt}>{formatDate(note.createdAt)}</time></small></article>) : <p>No recent internal notes.</p>}</section><form className="drawer-note" onSubmit={addNote}><label>Add internal note<textarea name="body" rows={3} required /></label><button className="admin-button" type="submit" disabled={working}><Send aria-hidden="true" /> Save note</button></form></div></aside>;
}

function ReportsView({ snapshot, canViewFinance }: { snapshot: AdminSnapshot; canViewFinance: boolean }) {
  const bookedStages = new Set(['accepted', 'contract_pending', 'deposit_pending', 'confirmed', 'planning', 'final_review', 'completed', 'review_requested', 'referral_requested']);
  const activeLeads = snapshot.leads.filter((lead) => !['lost', 'duplicate', 'spam', 'withdrawn', 'declined'].includes(lead.stage));
  const closeRate = snapshot.leads.length ? Math.round((snapshot.leads.filter((lead) => bookedStages.has(lead.stage)).length / snapshot.leads.length) * 100) : 0;
  const valuedBookings = canViewFinance ? snapshot.bookings.filter((booking) => booking.totalAmountCents !== undefined) : [];
  const averageEventValue = valuedBookings.length ? valuedBookings.reduce((total, booking) => total + (booking.totalAmountCents ?? 0), 0) / valuedBookings.length : 0;
  const sourceMap = new Map<string, { count: number; value: number; won: number }>();
  snapshot.leads.forEach((lead) => {
    const current = sourceMap.get(lead.source) ?? { count: 0, value: 0, won: 0 };
    current.count += 1;
    current.value += lead.estimatedValue ?? 0;
    if (bookedStages.has(lead.stage)) current.won += 1;
    sourceMap.set(lead.source, current);
  });
  const sources = [...sourceMap.entries()].sort((a, b) => b[1].value - a[1].value);
  const maxSourceValue = Math.max(...sources.map(([, value]) => value.value), 1);
  const typeMap = new Map<string, { count: number; revenue: number }>();
  snapshot.bookings.forEach((booking) => {
    const current = typeMap.get(booking.eventType) ?? { count: 0, revenue: 0 };
    current.count += 1;
    current.revenue += booking.totalAmountCents ?? 0;
    typeMap.set(booking.eventType, current);
  });
  const types = [...typeMap.entries()].sort((a, b) => b[1].revenue - a[1].revenue);
  const maxTypeRevenue = Math.max(...types.map(([, value]) => value.revenue), 1);
  const funnel = [
    ['Inquiry', snapshot.leads.length],
    ['Qualified', snapshot.leads.filter((lead) => !['new', 'reviewing', 'lost', 'duplicate', 'spam', 'withdrawn', 'declined'].includes(lead.stage)).length],
    ['Proposal', snapshot.proposals.filter((proposal) => ['sent', 'viewed', 'accepted'].includes(proposal.status)).length],
    ['Accepted', snapshot.proposals.filter((proposal) => proposal.status === 'accepted').length],
    ['Booked', snapshot.bookings.length],
  ] as const;
  const funnelMax = Math.max(...funnel.map(([, count]) => count), 1);
  const overduePayments = snapshot.payments.filter((payment) => payment.status === 'overdue' || (payment.status === 'pending' && new Date(payment.dueAt) < new Date())).length;
  const staleLeads = activeLeads.filter((lead) => lead.nextActionAt && new Date(lead.nextActionAt) < new Date()).length;
  const rightsPending = snapshot.credentials.filter((credential) => credential.publicStatus !== 'hidden' && (credential.evidenceStatus !== 'verified' || !['approved', 'not_applicable', 'text_only'].includes(credential.rightsStatus))).length;
  const automationAttention = snapshot.automations.filter((automation) => ['attention', 'error', 'failed'].includes(automation.status) || automation.error).length;

  return <div>
    <SectionHeader title="Business performance" description="A summary of your current records, from first inquiry to booking and event planning." action={<Link className="admin-button subtle" href="/api/admin/export?kind=leads" prefetch={false}><Download aria-hidden="true" /> Export source data</Link>} />
    <section className="metric-grid">
      <MetricCard label="Accepted or later" value={snapshot.leads.length ? `${closeRate}%` : '—'} detail={`${snapshot.bookings.length} booking records`} icon={TrendingUp} tone="lime" />
      <MetricCard label={canViewFinance ? 'Average event value' : 'Booking records'} value={canViewFinance ? valuedBookings.length ? formatCents(Math.round(averageEventValue)) : '—' : String(snapshot.bookings.length)} detail={canViewFinance ? 'Across current bookings' : 'Financial details restricted by role'} icon={BriefcaseBusiness} tone="purple" />
      <MetricCard label="Response target" value={`${snapshot.metrics.responseSlaMinutes} min`} detail="Configured target from inquiry to first response" icon={BellRing} tone="blue" />
      <MetricCard label="Portal completion" value={snapshot.portals.length ? `${snapshot.metrics.portalCompletion}%` : '—'} detail="Average planning readiness" icon={UserRoundCheck} tone="gold" />
    </section>
    <div className="report-grid">
      <Panel>
        <SectionHeader title="Lead source performance" description="Lead count, estimated pipeline value, and accepted-or-later outcomes by stored source." />
        <div className="report-list">{sources.length ? sources.map(([source, data]) => <div key={source}><header><strong>{source}</strong><span>{data.count} leads · {data.won} accepted or later</span><b>{formatMoney(data.value)}</b></header><div className="report-bar"><span style={{ width: `${Math.max(4, (data.value / maxSourceValue) * 100)}%` }} /></div></div>) : <EmptyState title="No attribution yet" body="Stored lead source categories will appear here." />}</div>
      </Panel>
      <Panel>
        <SectionHeader title="Stage and record summary" description="Current lead stages, proposals, and booking records. These counts can overlap." />
        <div className="funnel-report">{funnel.map(([label, count]) => <div key={label}><span>{label}</span><div><i style={{ width: `${(count > 0 ? Math.max(4, (count / funnelMax) * 100) : 0)}%` }} /></div><strong>{count}</strong></div>)}</div>
      </Panel>
      <Panel>
        <SectionHeader title="Revenue mix" description="Contracted event value by business line." />
        {canViewFinance ? <div className="report-list">{types.length ? types.map(([type, data]) => <div key={type}><header><strong>{type}</strong><span>{data.count} bookings</span><b>{formatCents(data.revenue)}</b></header><div className="report-bar report-bar-lime"><span style={{ width: `${Math.max(4, (data.revenue / maxTypeRevenue) * 100)}%` }} /></div></div>) : <EmptyState title="No booking revenue yet" body="Accepted proposals and booking records will populate the mix." />}</div> : <EmptyState icon={ShieldCheck} title="Financial reporting is restricted" body="Owner or manager access is required to view contracted revenue and payment exposure." />}
      </Panel>
      <Panel>
        <SectionHeader title="Operating risks" description="Exceptions that need human attention before they become client problems." />
        <div className="risk-grid"><div><CreditCard aria-hidden="true" /><strong>{overduePayments}</strong><span>Overdue payment milestones</span></div><div><BellRing aria-hidden="true" /><strong>{staleLeads}</strong><span>Leads past next action</span></div><div><ShieldCheck aria-hidden="true" /><strong>{rightsPending}</strong><span>Public proof items pending</span></div><div><Workflow aria-hidden="true" /><strong>{automationAttention}</strong><span>Provider jobs needing review</span></div></div>
      </Panel>
    </div>
  </div>;
}

function TeamView({ snapshot, runCommand, setModal, working, userRole }: { snapshot: AdminSnapshot; runCommand: (command: Command, successMessage: string) => Promise<boolean>; setModal: (modal: ModalState) => void; working: boolean; userRole: string }) {
  const canManage = userRole === 'owner';
  return <div>
    <SectionHeader title="Team members" description="Manage who can enter this workspace and what they can do. Only the owner can change access." action={<button className="admin-button" type="button" disabled={!canManage} title={canManage ? undefined : 'Owner role required'} onClick={() => setModal('staff')}><Plus aria-hidden="true" /> Add team member</button>} />
    {!canManage ? <div className="system-banner"><ShieldCheck aria-hidden="true" /><div><strong>Read-only team view.</strong><span>Only the owner role can add, deactivate, or change staff roles.</span></div></div> : null}
    <div className="team-grid">{snapshot.team.length ? snapshot.team.map((member) => <Panel key={member.email} className="team-card"><header><div className="team-avatar">{member.displayName.slice(0, 1).toUpperCase()}</div><span className={member.active ? 'status-pill status-healthy' : 'status-pill status-disabled'}>{member.active ? 'active' : 'disabled'}</span></header><h3>{member.displayName}</h3><p>{member.email}</p><label>Role<select value={member.role} disabled={!canManage || working} onChange={(event) => void runCommand({ type: 'staff.upsert', email: member.email, displayName: member.displayName, role: event.target.value }, `${member.displayName} role updated.`)}><option value="owner">Owner</option><option value="manager">Manager</option><option value="sales">Sales</option><option value="operations">Operations</option><option value="content">Content</option><option value="staff">Staff</option></select></label><button className="admin-button subtle" type="button" disabled={!canManage || working} onClick={() => void runCommand({ type: 'staff.status', email: member.email, active: !member.active }, member.active ? `${member.displayName} deactivated.` : `${member.displayName} reactivated.`)}>{member.active ? 'Deactivate access' : 'Reactivate access'}</button><small>Updated {formatDate(member.updatedAt)}</small></Panel>) : <EmptyState icon={UserCog} title="No staff records" body="Use Add team member to grant staff access with their Neon Auth account email." />}</div>
    <Panel>
      <SectionHeader title="Role boundaries" description="Use the lowest role that matches the person’s actual job. Sensitive commercial and access changes remain owner-controlled." />
      <div className="permission-grid"><div><strong>Owner</strong><span>Full system, staff access, commercial settings, claims, launch control</span></div><div><strong>Manager</strong><span>CRM, calendar, bookings, proposals, portal, tasks, reports</span></div><div><strong>Sales</strong><span>Leads, consultations, proposals, follow-up, source attribution</span></div><div><strong>Operations</strong><span>Calendar, bookings, planning, documents, live events, guest lists</span></div><div><strong>Content</strong><span>Credentials, evidence, rights, and tasks</span></div><div><strong>Staff</strong><span>Operational records, tasks, and guest check-in; no access administration</span></div></div>
    </Panel>
  </div>;
}

function BookingsView({ snapshot, runCommand, setModal, working, canViewFinance }: {
  setModal: (modal: ModalState) => void;
  snapshot: AdminSnapshot;
  runCommand: (command: Command, successMessage: string) => Promise<boolean>;
  working: boolean;
  canViewFinance: boolean;
}) {
  return <div>
    <SectionHeader title="Manage booked events" description="Review the agreement, payment milestones, and planning progress for each event." action={canViewFinance ? <button className="admin-button" type="button" disabled={working || !snapshot.bookings.length} onClick={()=>setModal('contract')}>Attach / edit agreement</button> : undefined} />
    <Panel className="flush-panel">
      <div className="admin-table-wrap">
        <table className="admin-data-table">
          <thead><tr><th>Client / event</th><th>Package</th><th>Commercial</th><th>Contract</th><th>Payment</th><th>Portal</th><th>Status</th></tr></thead>
          <tbody>{snapshot.bookings.map((booking) => <tr key={booking.id} id={`booking-${booking.id}`}>
            <td><strong>{booking.clientName}</strong><span>{formatDate(booking.eventDate)} · {booking.venue ?? 'Venue pending'}</span></td>
            <td>{booking.packageName ?? 'Custom scope'}</td>
            <td>{canViewFinance ? <><strong>{formatCents(booking.totalAmountCents ?? 0)}</strong><span>{formatCents(booking.balanceDueCents ?? 0)} balance</span></> : <span className="status-pill status-disabled">Restricted</span>}</td>
            <td><span className={statusClass(booking.contractStatus)}>{booking.contractStatus.replaceAll('_', ' ')}</span></td>
            <td>{canViewFinance && booking.paymentStatus ? <span className={statusClass(booking.paymentStatus)}>{booking.paymentStatus.replaceAll('_', ' ')}</span> : <span className="status-pill status-disabled">Restricted</span>}</td>
            <td><strong>{booking.portalCompletion}%</strong><Progress value={booking.portalCompletion} /></td>
            <td><select aria-label={`Booking status for ${booking.clientName}`} value={booking.status} disabled={working} onChange={(event) => void runCommand({ type: 'booking.status', bookingId: booking.id, status: event.target.value }, `${booking.clientName} booking updated.`)}><option value="planning">Planning</option><option value="final_review">Final review</option><option value="completed">Completed</option><option value="rescheduled">Rescheduled</option><option value="canceled">Canceled</option></select></td>
          </tr>)}</tbody>
        </table>
      </div>
      {!snapshot.bookings.length ? <EmptyState icon={BriefcaseBusiness} title="No bookings yet" body="Booked events appear here with their agreement, payment, and planning details." action={<Link className="text-link" href="/admin/proposals">Review proposals <ArrowUpRight aria-hidden="true" /></Link>} /> : null}
    </Panel>
    <div className="overview-grid equal">
      <Panel>
        <SectionHeader title="Payment milestones" description="Track due dates and external payment status. Payments are collected outside this workspace." action={canViewFinance ? <button className="admin-button" type="button" disabled={working || !snapshot.bookings.length} onClick={()=>setModal('payment')}>Add / edit milestone</button> : undefined} />
        {canViewFinance ? <div className="payment-list">{snapshot.payments.map((payment) => <div key={payment.id}><span className={`payment-indicator payment-${payment.status}`} /><div><strong>{payment.clientName}</strong><small>{payment.label} · due {formatDate(payment.dueAt)}</small></div><b>{formatCents(payment.amountCents)}</b>{['pending', 'overdue'].includes(payment.status) ? <select value={payment.status} disabled={working} aria-label={`Review ${payment.label} payment schedule status`} onChange={(event) => void runCommand({ type: 'payment.status', paymentId: payment.id, status: event.target.value }, 'Payment schedule status updated.')}><option value="pending">Pending</option><option value="overdue">Overdue</option></select> : <span className={statusClass(payment.status)}>{payment.status.replaceAll('_', ' ')}</span>}</div>)}</div> : <EmptyState icon={ShieldCheck} title="Payment details are restricted" body="Owner or manager access is required to view amounts, balances, and payment status." />}
      </Panel>
      <Panel>
        <SectionHeader title="Event readiness" description="Check agreement, payment, and planning progress before event week." />
        <div className="readiness-list">
          <div><FileCheck2 aria-hidden="true" /><span><strong>Contracts</strong><small>{snapshot.bookings.filter((item) => item.contractStatus === 'signed').length}/{snapshot.bookings.length} signed</small></span></div>
          {canViewFinance ? <div><CreditCard aria-hidden="true" /><span><strong>Payment coverage</strong><small>{snapshot.bookings.filter((item) => item.paymentStatus === 'paid' || item.paymentStatus === 'paid_in_full').length} paid in full</small></span></div> : <div><ShieldCheck aria-hidden="true" /><span><strong>Payment coverage</strong><small>Owner or manager access required</small></span></div>}
          <div><UserRoundCheck aria-hidden="true" /><span><strong>Planning average</strong><small>{snapshot.metrics.portalCompletion}% portal completion</small></span></div>
        </div>
      </Panel>
    </div>
  </div>;
}

function ProposalsView({ snapshot, runCommand, setModal, working, startBooking }: { snapshot: AdminSnapshot; runCommand: (command: Command, successMessage: string) => Promise<boolean>; setModal: (modal: ModalState) => void; working: boolean; startBooking?: (leadId: number) => void }) {
  const ready = snapshot.leads.length > 0 && snapshot.packages.some((pkg) => pkg.active);
  return <div><SectionHeader title="Manage proposals" description="Draft and review the scope and price, then enable the client response link when ready to share. Prices come from your saved packages. After acceptance, create the booking with its event date and deposit amount." action={<button className="admin-button" type="button" disabled={!ready} title={ready ? undefined : 'Create a real lead and an active priced package first'} onClick={() => setModal('proposal')}><Plus aria-hidden="true" /> Draft proposal</button>} />{snapshot.proposals.length ? <div className="proposal-grid">{snapshot.proposals.map((proposal) => <Panel key={proposal.id} className="proposal-card"><header><span className={statusClass(proposal.status)}>{proposal.status === 'sent' ? 'Link enabled' : proposal.status}</span><small>PROPOSAL #{proposal.id}</small></header><h3>{proposal.clientName}</h3><p>{proposal.packageName ?? 'Custom event scope'}</p><strong>{formatCents(proposal.totalAmountCents)}</strong><dl><div><dt>Expires</dt><dd>{formatDate(proposal.expiresAt)}{proposal.expiresAt ? <small>{formatTime(proposal.expiresAt)}</small> : null}</dd></div><div><dt>Link enabled</dt><dd>{formatDate(proposal.sentAt)}</dd></div><div><dt>Viewed</dt><dd>{formatDate(proposal.viewedAt)}</dd></div></dl><div className="proposal-actions">{proposal.bookingId ? <Link className="admin-button subtle" href={`/admin/bookings#booking-${proposal.bookingId}`}>View booking #{proposal.bookingId}</Link> : proposal.status === 'accepted' && proposal.leadId && proposal.totalAmountCents > 0 && startBooking ? <button className="admin-button subtle" type="button" disabled={working} onClick={() => startBooking(proposal.leadId!)}>Create booking</button> : null}{proposal.status === 'draft' ? <button className="admin-button subtle" type="button" disabled={working} title="Enable client responses before sharing this proposal link" onClick={() => void runCommand({ type: 'proposal.status', proposalId: proposal.id, status: 'sent' }, `Proposal #${proposal.id} response link enabled.`)}>Enable response link</button> : null}{['sent', 'viewed'].includes(proposal.status) ? <button className="admin-button subtle" type="button" disabled={working} onClick={() => void runCommand({ type: 'proposal.status', proposalId: proposal.id, status: 'expired' }, `Proposal #${proposal.id} expired.`)}>Expire link</button> : null}{proposal.publicToken && proposal.status !== 'draft' ? <Link href={`/proposal/${proposal.publicToken}`} className="icon-control" aria-label={`Open proposal #${proposal.id} public link`} title="Open public proposal link"><ExternalLink aria-hidden="true" /></Link> : null}</div></Panel>)}</div> : <EmptyState icon={FileText} title="No proposals yet" body={ready ? 'Draft a proposal from a lead using a priced package.' : 'A real lead and an active priced package are required before drafting.'} />}</div>;
}

function ClientsView({ snapshot }: { snapshot: AdminSnapshot }) {
  if (!snapshot.clients.length) return <div><SectionHeader title="Your client groups" description="Keep each event’s people and planning progress together." /><EmptyState icon={HeartHandshake} title="No client groups yet" body="Client groups appear as real inquiries and bookings are created. Start with your incoming leads." action={<Link className="admin-button subtle" href="/admin/leads">Review inquiries <ArrowUpRight aria-hidden="true" /></Link>} /></div>;
  return <div><SectionHeader title="Your client groups" description="Event contacts and planning progress in one place. Portal access is managed separately for each person." /><div className="client-grid">{snapshot.clients.map((client) => <Panel key={client.id} className="client-card"><header><span>{client.eventType}</span><span className={statusClass(client.status)}>{client.status}</span></header><h3>{client.name}</h3><p>{client.primaryEmail ?? 'No primary email'}</p><dl><div><dt>Event date</dt><dd>{formatDate(client.eventDate)}</dd></div><div><dt>Portal members</dt><dd>{client.portalMembers}</dd></div><div><dt>Planning</dt><dd>{client.planningProgress}%</dd></div></dl><Progress value={client.planningProgress} /><Link href="/admin/portal" className="text-link">Open portal operations <ArrowUpRight aria-hidden="true" /></Link></Panel>)}</div></div>;
}

function PortalOperationsView({ snapshot, setModal, userRole }: { snapshot: AdminSnapshot; setModal: (modal: ModalState) => void; userRole: string }) {
  const canManage = hasStaffCapability(userRole, 'portal.manage');
  return <div>
    <SectionHeader title="Client planning workspaces" description="Review planning progress and invite the right people. Each person sees only what their role allows." action={canManage ? <div className="header-actions"><button className="admin-button subtle" type="button" onClick={() => setModal('revoke')}><X aria-hidden="true" /> Revoke member</button><button className="admin-button" type="button" onClick={() => setModal('invite')}><Plus aria-hidden="true" /> Invite member</button></div> : undefined} />
    {snapshot.portals.length ? <div className="portal-grid">{snapshot.portals.map((portal) => { const percent = portal.checklistTotal > 0 ? Math.round((portal.checklistComplete / portal.checklistTotal) * 100) : 0; return <Panel key={portal.bookingId} className="portal-card"><header><div><small>BOOKING #{portal.bookingId}</small><h3>{portal.clientName}</h3></div><b>{portal.checklistTotal > 0 ? `${percent}%` : '—'}</b></header><Progress value={percent} /><div className="portal-stat-grid"><div><strong>{portal.checklistTotal > 0 ? `${portal.checklistComplete}/${portal.checklistTotal}` : '—'}</strong><span>Checklist</span></div><div><strong>{portal.timelineItems}</strong><span>Timeline</span></div><div><strong>{portal.musicRequests}</strong><span>Songs</span></div><div><strong>{portal.vendorCount}</strong><span>Vendors</span></div></div><footer><span className={statusClass(portal.questionnaireStatus)}>{portal.questionnaireStatus.replaceAll('_', ' ')}</span>{portal.unreadMessages === null ? <span>Messages</span> : <span>{portal.unreadMessages} unread messages</span>}<span>{formatDate(portal.eventDate)}</span></footer></Panel>; })}</div> : <EmptyState icon={PanelsTopLeft} title="No client portals yet" body="A portal appears when a real booking is linked to a client group." />}
    <div className="overview-grid equal">
      <Panel><SectionHeader title="What clients can do" description="Each booking brings the essential planning details into one private workspace." /><div className="capability-grid"><div><UserRoundCheck aria-hidden="true" /><strong>Membership roles</strong><span>Couple, planner, parent, staff</span></div><div><ListTodo aria-hidden="true" /><strong>Questionnaire</strong><span>Versioned drafts and submission</span></div><div><CalendarDays aria-hidden="true" /><strong>Shared timeline</strong><span>Actor and timestamp tracking</span></div><div><Music2 aria-hidden="true" /><strong>Music planning</strong><span>Must-play, requests, do-not-play</span></div><div><FileCheck2 aria-hidden="true" /><strong>Private documents</strong><span>Protected R2 access by role</span></div><div><BellRing aria-hidden="true" /><strong>Messages</strong><span>Audited staff/client communication</span></div></div></Panel>
      <Panel><SectionHeader title="Share a private document" description="Choose the booking and who should be allowed to see the file." /><DocumentUploader bookings={snapshot.bookings} /></Panel>
    </div>
  </div>;
}

function LiveView({ snapshot, setModal, runCommand, working, editShow }: { snapshot: AdminSnapshot; setModal: (modal: ModalState) => void; runCommand: (command: Command, successMessage: string) => Promise<boolean>; working: boolean; editShow: (id: number) => void }) {
  return <div>
    <SectionHeader title="Shows and guest lists" description="Create a live date, review its public page, and manage guest arrivals in the roster below." action={<button className="admin-button" type="button" onClick={() => setModal('show')}><Plus aria-hidden="true" /> Add show</button>} />
    {!snapshot.shows.length ? <EmptyState icon={Radio} title="No live shows yet" body="Add the date, venue, and guest-list settings for your next show." action={<button className="admin-button subtle" type="button" onClick={() => setModal('show')}><Plus aria-hidden="true" /> Add your first show</button>} /> : null}
    <div className="show-grid">{snapshot.shows.map((show) => { const percent = show.guestListCapacity ? Math.min(100, Math.round(show.guestCount / show.guestListCapacity * 100)) : 0; return <Panel key={show.id} className="show-card"><header><span className={statusClass(show.status)}>{show.status}</span><time>{formatDate(show.startsAt, { weekday: 'short', month: 'short', day: 'numeric' })}</time></header><h3>{show.title}</h3><p>{show.venue} · {formatTime(show.startsAt)}</p><div className="guest-meter"><div><strong>{show.guestCount}</strong><span>of {show.guestListCapacity ?? '∞'} requested</span></div><div><strong>{show.checkedInCount}</strong><span>checked in</span></div></div><Progress value={percent} /><footer>{show.guestListEnabled ? <span className="live-enabled">Guest list live</span> : <span>Guest list disabled</span>}<Link href={`/live/${show.id}`} className="text-link">Public page <ExternalLink aria-hidden="true" /></Link>{show.status !== 'archived' ? <><button className="admin-button subtle" type="button" onClick={() => editShow(show.id)}>Edit</button><button className="admin-button subtle" type="button" disabled={working} onClick={() => void runCommand({ type: 'show.archive', showId: show.id }, 'Show archived.')}>Archive</button></> : null}</footer></Panel>; })}</div>
    <Panel className="flush-panel">
      <SectionHeader title="Guest check-in" description="Match the guest to their show, then check in the party. Use Undo to correct a check-in." action={<Link className="admin-button subtle" href="/api/admin/export?kind=guest-list"><Download aria-hidden="true" /> Export roster</Link>} />
      {snapshot.guestList.length ? <div className="admin-table-wrap"><table className="admin-data-table"><thead><tr><th>Guest</th><th>Show</th><th>Party</th><th>Status</th><th>Requested</th><th>Door</th></tr></thead><tbody>{snapshot.guestList.map((entry) => <tr key={entry.id}><td><strong>{entry.name}</strong><span>{entry.email}{entry.phone ? ` · ${entry.phone}` : ''}</span></td><td>{entry.showTitle}</td><td>{entry.partySize}</td><td><span className={statusClass(entry.status)}>{entry.status.replaceAll('_', ' ')}</span></td><td>{formatDate(entry.createdAt)}<span>{formatTime(entry.createdAt)}</span></td><td><button className={`admin-button compact ${entry.checkedInAt ? 'subtle' : ''}`} type="button" disabled={working} onClick={() => void runCommand({ type: 'guest.checkin', entryId: entry.id, checkedIn: !entry.checkedInAt }, entry.checkedInAt ? `${entry.name} checked out.` : `${entry.name} checked in.`)}>{entry.checkedInAt ? 'Undo' : `Check in ${entry.partySize}`}</button></td></tr>)}</tbody></table></div> : <EmptyState icon={UserRoundCheck} title="No guest-list entries yet" body="Public show pages can collect capacity-controlled requests as soon as a show is published." />}
    </Panel>
  </div>;
}

type PrivateAsset = { name: string; size: number; uploadedAt: string | null };

function AssetLibraryView() {
  const [uploadState, setUploadState] = useState<{ kind: 'idle' | 'uploading' | 'success' | 'error'; completed: number; total: number; message: string }>({ kind: 'idle', completed: 0, total: 0, message: '' });
  const [assetRevision, setAssetRevision] = useState(0);
  const [privateAssets, setPrivateAssets] = useState<PrivateAsset[] | null>(null);
  const [inventoryError, setInventoryError] = useState('');

  const loadAssets = async () => {
    try {
      const response = await fetch('/api/admin/assets', { cache: 'no-store' });
      const data = await response.json() as { assets?: PrivateAsset[]; error?: string };
      if (!response.ok || !Array.isArray(data.assets)) throw new Error(data.error ?? 'Private asset inventory is unavailable.');
      setPrivateAssets(data.assets);
      setInventoryError('');
    } catch (caught) {
      setPrivateAssets(null);
      setInventoryError(caught instanceof Error ? caught.message : 'Private asset inventory is unavailable.');
    }
  };

  // The inventory is loaded from R2 after the protected dashboard mounts.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadAssets(); }, []);

  async function uploadPrivateAssets(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    if (!files.length) return;

    setUploadState({ kind: 'uploading', completed: 0, total: files.length, message: 'Securing files in the private review vault.' });
    const failures: string[] = [];
    let completed = 0;

    for (let index = 0; index < files.length; index += 3) {
      const batch = files.slice(index, index + 3);
      const results = await Promise.allSettled(batch.map(async (file) => {
        const response = await fetch('/api/admin/assets', {
          method: 'POST',
          headers: {
            'content-type': file.type || (file.name.endsWith('.mp4') ? 'video/mp4' : 'image/webp'),
            'x-djys-asset-name': file.name,
          },
          body: file,
        });
        if (!response.ok) {
          const payload = await response.json().catch(() => null) as { error?: string } | null;
          throw new Error(payload?.error ?? `Upload failed with status ${response.status}.`);
        }
      }));

      results.forEach((result, resultIndex) => {
        if (result.status === 'rejected') failures.push(`${batch[resultIndex].name}: ${result.reason instanceof Error ? result.reason.message : 'Upload failed.'}`);
      });
      completed += batch.length;
      setUploadState({ kind: 'uploading', completed, total: files.length, message: 'Securing files in the private review vault.' });
    }

    input.value = '';
    if (failures.length) {
      setUploadState({ kind: 'error', completed, total: files.length, message: `${failures.length} file${failures.length === 1 ? '' : 's'} could not be stored. ${failures[0]}` });
      return;
    }

    setAssetRevision(Date.now());
    await loadAssets();
    setUploadState({ kind: 'success', completed, total: files.length, message: `${files.length} private asset${files.length === 1 ? '' : 's'} secured in R2.` });
  }

  const privateAssetUrl = (name: string) => `/api/admin/assets/${name}${assetRevision ? `?v=${assetRevision}` : ''}`;
  const photos = privateAssets?.filter((asset) => /^photo-\d{2}\.webp$/i.test(asset.name)) ?? [];
  const reels = privateAssets?.filter((asset) => /^reel-\d{2}\.mp4$/i.test(asset.name)) ?? [];
  const posters = privateAssets?.filter((asset) => /^poster-\d{2}\.webp$/i.test(asset.name)) ?? [];
  const privateNames = new Set(privateAssets?.map((asset) => asset.name) ?? []);
  const inventoryCount = (count: number) => privateAssets ? String(count) : '—';

  return <div className="asset-library-view">
    <SectionHeader title="Asset library" description="Live inventory from the private review vault, alongside the public motion selection." />
    {inventoryError ? <div className="admin-error" role="alert"><CircleAlert aria-hidden="true" />{inventoryError}<button className="admin-button subtle" type="button" onClick={() => void loadAssets()}>Retry</button></div> : null}
    <section className="asset-summary" aria-label="Asset inventory summary">
      <div><strong>{inventoryCount(photos.length)}</strong><span>private photographs</span></div><div><strong>{inventoryCount(reels.length)}</strong><span>private motion files</span></div><div><strong>{inventoryCount(posters.length)}</strong><span>private posters</span></div><div><strong>{publicReels.length}</strong><span>public motion files</span></div><div><strong>{inventoryCount(privateAssets?.length ?? 0)}</strong><span>files in R2</span></div>
    </section>

    <Panel className="asset-intake-panel"><div className="asset-intake-copy"><span>PRIVATE R2 INTAKE</span><h3>Sync the protected review vault.</h3><p>Select supplied review assets here when the vault needs to be restored or refreshed. Files are checked against the fixed inventory, stored privately, and never moved onto a public URL.</p></div><div className="asset-intake-action"><label className={`admin-button asset-upload-button ${uploadState.kind === 'uploading' ? 'is-busy' : ''}`}><Upload aria-hidden="true" />{uploadState.kind === 'uploading' ? `Securing ${uploadState.completed}/${uploadState.total}` : 'Select private assets'}<input aria-label="Select private asset files" type="file" accept="image/webp,video/mp4" multiple disabled={uploadState.kind === 'uploading'} onChange={(event) => void uploadPrivateAssets(event)} /></label>{uploadState.kind !== 'idle' ? <p className={`asset-upload-status is-${uploadState.kind}`} role="status" aria-live="polite">{uploadState.message}</p> : <p className="asset-upload-status">Owner-only · WebP and MP4 · 15 MB maximum per file</p>}</div></Panel>

    <Panel><SectionHeader title="Identity plates" description="Approved black, gold, and chrome brand treatments supplied for this build." /><div className="asset-grid identity-asset-grid">{identityAssets.map((asset) => <figure className="asset-card" key={asset.src}><Image src={asset.src} alt={asset.label} fill unoptimized sizes="260px" /><figcaption><strong>{asset.label}</strong><span className="status-pill status-approved">Brand system</span></figcaption></figure>)}</div></Panel>

    <Panel><SectionHeader title="Public motion selection" description="These four clips are included across the public site." /><div className="asset-grid motion-asset-grid">{publicReels.map((id) => <figure className="asset-card" key={`public-${id}`}><video controls playsInline preload="none" poster={`/media/archive/poster-${id}.webp`} aria-label={`DJ YS public motion asset ${id}`}><source src={`/media/archive/reel-${id}.mp4`} type="video/mp4" /></video><figcaption><strong>Motion {id}</strong><span className="status-pill status-approved">Public selection</span></figcaption></figure>)}</div></Panel>

    <Panel><SectionHeader title="Private motion review" description="Only videos currently stored in R2 appear here. These previews require staff access." />{reels.length ? <div className="asset-grid motion-asset-grid">{reels.map((asset) => { const id = asset.name.match(/\d{2}/)?.[0] ?? asset.name; const posterName = `poster-${id}.webp`; return <figure className="asset-card" key={asset.name}><video controls playsInline preload="none" poster={privateNames.has(posterName) ? privateAssetUrl(posterName) : undefined} aria-label={`Private DJ YS motion asset ${id}`}><source src={privateAssetUrl(asset.name)} type="video/mp4" /></video><figcaption><strong>Motion {id}</strong><span className="status-pill status-review">Private R2 review</span></figcaption></figure>; })}</div> : <EmptyState icon={Images} title={privateAssets ? 'No private videos stored' : 'Loading private inventory'} body={privateAssets ? 'Use the private intake above to add reviewed footage.' : 'Checking the protected R2 vault.'} />}</Panel>

    <Panel><SectionHeader title="Private photography" description="Only photographs currently stored in R2 appear here. A preview does not grant public usage rights." />{photos.length ? <div className="asset-grid photo-asset-grid">{photos.map((asset) => <figure className="asset-card" key={asset.name}><Image src={privateAssetUrl(asset.name)} alt={`Private DJ YS archive photograph ${asset.name}`} fill unoptimized sizes="220px" /><figcaption><strong>{asset.name.replace('.webp', '').replace('-', ' ')}</strong><span className="status-pill status-review">Private R2 review</span></figcaption></figure>)}</div> : <EmptyState icon={Images} title={privateAssets ? 'No private photographs stored' : 'Loading private inventory'} body={privateAssets ? 'Use the private intake above to add reviewed photographs.' : 'Checking the protected R2 vault.'} />}</Panel>
  </div>;
}

function ContentView({ snapshot, runCommand, working }: { snapshot: AdminSnapshot; runCommand: (command: Command, successMessage: string) => Promise<boolean>; working: boolean }) {
  return <div><SectionHeader title="Credentials and usage rights" description="Record the evidence and permission behind each public claim. Website publication is a separate reviewed step." /><Panel className="flush-panel"><div className="admin-table-wrap"><table className="admin-data-table"><thead><tr><th>Credential</th><th>Relationship wording</th><th>Evidence</th><th>Rights</th><th>Review status</th><th>Reviewed</th></tr></thead><tbody>{snapshot.credentials.map((credential) => <tr key={credential.id}><td><strong>{credential.name}</strong><span>{credential.credentialType}</span></td><td>{credential.relationshipLabel}</td><td><select aria-label={`Evidence status for ${credential.name}`} value={credential.evidenceStatus} disabled={working} onChange={(event) => void runCommand({ type: 'credential.status', credentialId: credential.id, evidenceStatus: event.target.value }, `${credential.name} evidence status updated.`)}><option value="pending">Pending</option><option value="review">Review</option><option value="verified">Verified</option><option value="blocked">Blocked</option><option value="rejected">Rejected</option></select></td><td><select aria-label={`Rights status for ${credential.name}`} value={credential.rightsStatus} disabled={working} onChange={(event) => void runCommand({ type: 'credential.status', credentialId: credential.id, rightsStatus: event.target.value }, `${credential.name} rights status updated.`)}><option value="pending">Pending</option><option value="text_only">Text only</option><option value="not_applicable">N/A</option><option value="approved">Approved</option><option value="restricted">Restricted</option><option value="rejected">Rejected</option></select></td><td><select aria-label={`Review status for ${credential.name}`} value={credential.publicStatus} disabled={working} onChange={(event) => void runCommand({ type: 'credential.status', credentialId: credential.id, publicStatus: event.target.value }, `${credential.name} review status updated.`)}><option value="hidden">Hidden</option><option value="text_only">Text only</option><option value="draft">Draft</option><option value="published">Approved for a future publish</option></select></td><td>{formatDate(credential.reviewedAt)}</td></tr>)}</tbody></table></div></Panel><div className="overview-grid equal"><Panel><SectionHeader title="Publishing guardrails" /><div className="guardrail-list"><div><CheckCircle2 aria-hidden="true" /><span><strong>Evidence required</strong><small>Exact role, source, relationship label, and review date.</small></span></div><div><CheckCircle2 aria-hidden="true" /><span><strong>Rights required</strong><small>Logo and media rights tracked separately from factual proof.</small></span></div><div><CheckCircle2 aria-hidden="true" /><span><strong>Deployment review required</strong><small>Only the public source allowlist ships; this ledger never bypasses deployment review.</small></span></div></div></Panel><Panel><SectionHeader title="Public content surfaces" /><div className="simple-ledger"><div><span>Selected photography</span><b>Curated source allowlist</b></div><div><span>Selected motion</span><b>Four reviewed reels</b></div><div><span>Event pages</span><b>Published from real show records</b></div><div><span>Press and credentials</span><b>Evidence review required</b></div></div></Panel></div></div>;
}

function AutomationsView({ snapshot, runCommand, working, canRun }: { snapshot: AdminSnapshot; runCommand: (command: Command, successMessage: string)=>Promise<boolean>; working:boolean; canRun:boolean }) {
  return <div><SectionHeader title="Operational checks" description="Run internal overdue lead, proposal and payment checks. External notification jobs remain disabled." action={canRun ? <button className="admin-button" type="button" disabled={working} onClick={()=>void runCommand({type:'automation.run'},'Operational checks completed. Review the ledger for results.')}>Run checks now</button> : undefined} /><div className="automation-grid">{snapshot.automations.length ? snapshot.automations.map((automation) => <Panel key={automation.id} className="automation-card"><header><Workflow aria-hidden="true" /><span className={statusClass(automation.status)}>{automation.status}</span></header><h3>{automation.automationKey.replaceAll('_', ' ')}</h3><p>{automation.entityType ? `${automation.entityType} #${automation.entityId}` : 'Provider job record'}</p><dl><div><dt>Recorded schedule</dt><dd>{formatDate(automation.scheduledAt)} {formatTime(automation.scheduledAt)}</dd></div><div><dt>Completed</dt><dd>{formatDate(automation.completedAt)}</dd></div></dl>{automation.error ? <div className="automation-error"><CircleAlert aria-hidden="true" />{automation.error}</div> : null}{canRun && ['lead_sla_overdue','proposal_expiring','payment_overdue'].includes(automation.automationKey) && ['failed','scheduled'].includes(automation.status) ? <button className="admin-button subtle" disabled={working} type="button" onClick={()=>void runCommand({type:'automation.retry',automationId:automation.id},'Check evaluated.')}>Retry check</button>:null}</Panel>) : <EmptyState icon={Workflow} title="No recorded checks" body="Run operational checks to evaluate overdue records." />}</div><Panel><SectionHeader title="Planned adapters — disabled" description="These are implementation targets, not active automations." /><div className="capability-grid"><div><BellRing aria-hidden="true" /><strong>Inquiry response</strong><span>Requires Resend credentials and an executor</span></div><div><CalendarDays aria-hidden="true" /><strong>Consultation flow</strong><span>Requires a calendar adapter and an executor</span></div><div><FileText aria-hidden="true" /><strong>Commercial flow</strong><span>Requires contract and notification adapters</span></div><div><PanelsTopLeft aria-hidden="true" /><strong>Planning flow</strong><span>Requires a scheduled executor</span></div><div><CreditCard aria-hidden="true" /><strong>Payment flow</strong><span>Webhook reconciliation requires provider setup; reminders are not enabled</span></div><div><HeartHandshake aria-hidden="true" /><strong>Post-event flow</strong><span>Requires a notification executor</span></div></div></Panel></div>;
}

type HealthCheck = { status: 'healthy' | 'warning' | 'error'; detail: string };

function SystemHealthPanel() {
  const [health, setHealth] = useState<{ checkedAt: string; checks: Record<string, HealthCheck> } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/health', { cache: 'no-store' });
      const data = await response.json() as { checkedAt?: string; checks?: Record<string, HealthCheck>; error?: string };
      if (!data.checks || !data.checkedAt) throw new Error(data.error ?? 'System health could not be checked.');
      setHealth({ checkedAt: data.checkedAt, checks: data.checks });
      setError('');
      if (!response.ok && response.status !== 503) throw new Error(data.error ?? 'System health could not be checked.');
    } catch (caught) {
      setHealth(null);
      setError(caught instanceof Error ? caught.message : 'System health could not be checked.');
    } finally {
      setLoading(false);
    }
  };

  // Health reflects the live bindings and provider configuration, not static release claims.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void refresh(); }, []);

  return <Panel className="system-health-panel">
    <SectionHeader title="System health" description={health ? `Checked ${formatDate(health.checkedAt)} at ${formatTime(health.checkedAt)}.` : 'Checking live storage and provider configuration.'} action={<button className="admin-button subtle" type="button" disabled={loading} onClick={() => void refresh()}><RefreshCw aria-hidden="true" className={loading ? 'is-spinning' : ''} /> Refresh checks</button>} />
    {error ? <div className="admin-error" role="alert"><CircleAlert aria-hidden="true" />{error}</div> : null}
    {health ? <div className="system-health-list">{Object.entries(health.checks).map(([name, check]) => <div key={name}><span className={healthClass(check.status)} aria-hidden="true" /><div><strong>{name.replaceAll(/([a-z])([A-Z])/g, '$1 $2').replaceAll('_', ' ')}</strong><span>{check.detail}</span></div><span className={statusClass(check.status)}>{check.status}</span></div>)}</div> : loading ? <p className="system-health-pending">Checking Neon PostgreSQL, R2 storage, and configured providers…</p> : null}
  </Panel>;
}

function SettingsView({ snapshot, runCommand, setModal, working, editPackage }: { snapshot: AdminSnapshot; runCommand: (command: Command, successMessage: string) => Promise<boolean>; setModal: (modal: ModalState) => void; working: boolean; editPackage: (id: number) => void }) {
  return <div><SectionHeader title="Workspace configuration" description="Manage connected services and proposal packages, then review access and system health below." /><div className="settings-grid"><Panel><SectionHeader title="Integration configuration" description="Configuration state only; live provider health cannot be set manually." /><div className="integration-list">{snapshot.integrations.map((integration) => {
    const hostManaged = integration.status === 'configured_by_binding' || integration.status === 'configured_by_host';
    return <div key={integration.key}><span className={healthClass(integration.status)} /><div><strong>{integration.provider}</strong><small>{integration.lastError ?? integration.status.replaceAll('_', ' ')}</small></div>{hostManaged ? <span className="status-pill status-configured">Managed by host</span> : <select aria-label={`${integration.provider} configuration status`} value={integration.status} disabled={working} onChange={(event) => void runCommand({ type: 'integration.status', key: integration.key, provider: integration.provider, status: event.target.value }, `${integration.provider} configuration updated.`)}><option value="not_configured">Not configured</option><option value="configured">Configured</option><option value="disabled">Disabled</option><option value="ready_for_secret">Ready for secret</option><option value="binding_required">Binding required</option><option value="not_selected">Not selected</option></select>}</div>;
  })}</div></Panel><Panel><SectionHeader title="Proposal packages" description="Saved scopes and prices used when drafting proposals. These prices are not displayed on the public website." action={<button className="admin-button subtle" type="button" onClick={() => setModal('package')}><Plus aria-hidden="true" /> Add package</button>} /><div className="package-list">{snapshot.packages.map((pkg) => <div key={pkg.id}><div><strong>{pkg.name}</strong><small>{pkg.audience} · {pkg.description}{pkg.active ? '' : ' · Archived'}</small></div><b>{pkg.baseAmountCents ? formatCents(pkg.baseAmountCents) : 'Price pending'}</b>{pkg.active ? <span><button className="admin-button subtle" type="button" onClick={() => editPackage(pkg.id)}>Edit</button><button className="admin-button subtle" type="button" disabled={working} onClick={() => void runCommand({ type: 'package.archive', packageId: pkg.id }, 'Package archived. Existing proposals keep their saved price.')}>Archive</button></span> : null}</div>)}</div></Panel></div><Panel className="flush-panel"><SectionHeader title="Recent activity" description="A record of changes: when they happened, who made them, and which record was affected." />{snapshot.audit.length ? <div className="admin-table-wrap"><table className="admin-data-table"><thead><tr><th>When</th><th>Actor</th><th>Action</th><th>Entity</th></tr></thead><tbody>{snapshot.audit.slice(0, 20).map((event) => <tr key={event.id}><td><strong>{formatDate(event.createdAt)}</strong><span>{formatTime(event.createdAt)}</span></td><td>{event.actorEmail}</td><td>{event.action.replaceAll('_', ' ')}</td><td>{event.entityType}{event.entityId ? ` #${event.entityId}` : ''}</td></tr>)}</tbody></table></div> : <EmptyState title="No audit events yet" body="Changes made in this workspace will appear here with their time and author." />}</Panel><SystemHealthPanel /></div>;
}

function chicagoLocal(value: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(value));
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

function CommandModal({ modal, snapshot, initialLeadId, editingPackageId, editingShowId, close, runCommand, working, error }: { modal: Exclude<ModalState, null>; snapshot: AdminSnapshot; initialLeadId?: number | null; editingPackageId?: number | null; editingShowId?: number | null; close: () => void; runCommand: (command: Command, successMessage: string) => Promise<boolean>; working: boolean; error: string }) {
  const editingPackage = snapshot.packages?.find((pkg) => pkg.id === editingPackageId) ?? null;
  const editingShow = snapshot.shows?.find((show) => show.id === editingShowId) ?? null;
  const [validationError, setValidationError] = useState('');
  const bookingProposals = [...snapshot.proposals].filter((proposal) => proposal.status === 'accepted' && proposal.leadId && !proposal.bookingId && proposal.totalAmountCents > 0).sort((a, b) => (b.acceptedAt ?? '').localeCompare(a.acceptedAt ?? '') || b.id - a.id).filter((proposal, index, all) => all.findIndex((candidate) => candidate.leadId === proposal.leadId) === index);
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef(close);
  useEffect(() => { closeRef.current = close; }, [close]);
  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const controls = () => Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]')).filter((element) => !element.hidden);
    controls()[0]?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current(); }
      if (event.key !== 'Tab') return;
      const items = controls(), first = items[0], last = items.at(-1);
      if (!first || !last) { event.preventDefault(); dialog.focus(); return; }
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keydown);
    return () => { document.removeEventListener('keydown', keydown); document.body.style.overflow = previousOverflow; trigger?.focus(); };
  }, []);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setValidationError('');
    const iso = (name: string) => { const value = String(data.get(name) ?? ''); return value ? businessDateTimeToIso(value) : null; };
    try {
    if (modal === 'event') void runCommand({ type: 'event.create', title: String(data.get('title')), kind: String(data.get('kind')), startAt: iso('startAt'), endAt: iso('endAt'), timezone: 'America/Chicago', location: String(data.get('location') || '') || null, status: String(data.get('status')), notes: String(data.get('notes') || '') || null }, 'Calendar event created.');
    if (modal === 'task') void runCommand({ type: 'task.create', title: String(data.get('title')), description: String(data.get('description') || '') || null, priority: String(data.get('priority')), dueAt: iso('dueAt'), assigneeEmail: String(data.get('assigneeEmail') || '') || null }, 'Task created.');
    if (modal === 'booking') {
      const leadId = Number(data.get('leadId'));
      const amount = String(data.get('depositAmount') ?? '').trim();
      if (!bookingProposals.some((proposal) => proposal.leadId === leadId)) throw new Error('Choose an accepted proposal without an existing booking.');
      if (!/^\d+(?:\.\d{1,2})?$/.test(amount)) throw new Error('Enter a nonnegative deposit amount in USD with up to two decimal places.');
      void runCommand({ type: 'booking.create', leadId, eventDate: String(data.get('eventDate')), venue: String(data.get('venue') || '') || null, depositAmountCents: Math.round(Number(amount) * 100) }, 'Booking created. Use View booking to review its details.');
    }
    if (modal === 'proposal') void runCommand({ type: 'proposal.create', leadId: Number(data.get('leadId')), packageId: Number(data.get('packageId')), expiresAt: iso('expiresAt') }, 'Draft proposal created.');
    if (modal === 'show') void runCommand({ type: editingShow ? 'show.update' : 'show.create', ...(editingShow ? { showId: editingShow.id } : {}), title: String(data.get('title')), venue: String(data.get('venue')), startsAt: iso('startsAt'), endsAt: iso('endsAt'), ticketUrl: String(data.get('ticketUrl') || '') || null, guestListEnabled: data.get('guestListEnabled') === 'on', guestListCapacity: data.get('guestListCapacity') ? Number(data.get('guestListCapacity')) : null }, editingShow ? 'Live event updated.' : 'Live event created.');
    if (modal === 'package') void runCommand({ type: editingPackage ? 'package.update' : 'package.create', ...(editingPackage ? { packageId: editingPackage.id } : {}), name: String(data.get('name')), audience: String(data.get('audience')), description: String(data.get('description')), baseAmountCents: Math.round(Number(data.get('amount')) * 100) }, editingPackage ? 'Package updated. New proposals use the new price.' : 'Package created.');
    if (modal === 'invite') void runCommand({ type: 'portal.invite', clientGroupId: Number(data.get('clientGroupId')), email: String(data.get('email')), role: String(data.get('role')) }, 'Portal invitation recorded.');
    if (modal === 'revoke') void runCommand({ type: 'portal.revoke', clientGroupId: Number(data.get('clientGroupId')), email: String(data.get('email')) }, 'Portal access revoked.');
    if (modal === 'payment') {
      const paymentId=Number(data.get('paymentId')) || undefined;
      const amount=String(data.get('amount')).trim();
      if (!/^\d+(?:\.\d{1,2})?$/.test(amount) || Number(amount)<=0) throw new Error('Enter a positive amount in USD.');
      const dueAt=iso('dueAt');
      if(!dueAt) throw new Error('Enter a due date and time.');
      void runCommand({type:'payment.upsert',bookingId:Number(data.get('bookingId')),paymentId,label:String(data.get('label')),amountCents:Math.round(Number(amount)*100),dueAt,stripeSessionId:String(data.get('stripeSessionId')||'').trim()||undefined},'Payment milestone saved; external checkout is not marked paid.');
    }
    if (modal === 'contract') {
      const bookingId=Number(data.get('bookingId'));
      const booking=snapshot.bookings.find(item=>item.id===bookingId);
      if (!booking) throw new Error('Choose a booking.');
      void runCommand({type:'contract.upsert',bookingId,contractId:booking.contractId??undefined,provider:String(data.get('provider')),externalId:String(data.get('externalId')),signerName:String(data.get('signerName')),signerEmail:String(data.get('signerEmail'))},'Provider agreement attached; signature status is reconciled externally.');
    }
    if (modal === 'staff') void runCommand({ type: 'staff.upsert', email: String(data.get('email')), displayName: String(data.get('displayName')), role: String(data.get('role')), clerkUserId: String(data.get('providerSubject')).trim() }, 'Team member identity saved. Activate access if this member was previously disabled.');
    } catch (validationFailure) { setValidationError(validationFailure instanceof Error ? validationFailure.message : 'Check the entered date and time.'); }
  };
  const titles: Record<Exclude<ModalState, null>, string> = { event: 'Add calendar event', task: 'Create task', booking: 'Create booking', proposal: 'Draft proposal', show: editingShow ? 'Edit live event' : 'Add live event', package: editingPackage ? 'Edit package' : 'Create package', invite: 'Invite portal member', revoke: 'Revoke portal member', staff: 'Add team member', payment:'Payment milestone', contract:'Attach provider agreement' };
  return <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><section ref={dialogRef} className="admin-modal" tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="modal-title"><header><div><small>DJ YS OPERATING SYSTEM</small><h2 id="modal-title">{titles[modal]}</h2></div><button type="button" aria-label="Close dialog" onClick={close}><X aria-hidden="true" /></button></header><form onSubmit={submit}>
    {modal === 'event' ? <><label>Title<input name="title" required maxLength={180} /></label><div className="modal-row"><label>Type<select name="kind"><option value="wedding">Wedding</option><option value="corporate">Corporate</option><option value="consultation">Consultation</option><option value="live">Live</option><option value="hold">Hold</option><option value="blocked">Unavailable</option></select></label><label>Status<select name="status"><option value="tentative">Tentative</option><option value="hold">Hold</option><option value="confirmed">Confirmed</option><option value="blocked">Blocked</option></select></label></div><div className="modal-row"><label>Starts (Central Time)<input type="datetime-local" name="startAt" required /></label><label>Ends (Central Time)<input type="datetime-local" name="endAt" required /></label></div><label>Location<input name="location" maxLength={240} /></label><label>Notes<textarea name="notes" rows={3} /></label></> : null}
    {modal === 'task' ? <><label>Task<input name="title" required maxLength={180} /></label><label>Description<textarea name="description" rows={3} /></label><div className="modal-row"><label>Priority<select name="priority"><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option><option value="low">Low</option></select></label><label>Due (Central Time)<input type="datetime-local" name="dueAt" /></label></div><label>Assignee email<input name="assigneeEmail" type="email" /></label></> : null}
    {modal === 'booking' ? <><label>Accepted proposal<select name="leadId" required defaultValue={initialLeadId ?? undefined}>{bookingProposals.map((proposal) => <option key={proposal.id} value={proposal.leadId!}>#{proposal.id} · {proposal.clientName} · {formatCents(proposal.totalAmountCents)}</option>)}</select></label><label>Event date<input name="eventDate" type="date" required /></label><label>Venue (optional)<input name="venue" maxLength={240} /></label><label>Deposit amount (USD)<input name="depositAmount" type="number" min="0" step="0.01" required /></label><p className="modal-help">The server uses the latest accepted proposal price. Enter 0 only if no deposit is required. Creating this record does not charge a payment or send a contract.</p></> : null}
    {modal === 'proposal' ? <><label>Lead<select name="leadId" required>{snapshot.leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.name} — {lead.eventType}</option>)}</select></label><label>Priced package<select name="packageId" required>{snapshot.packages.filter((pkg) => pkg.active).map((pkg) => <option key={pkg.id} value={pkg.id}>{pkg.name} · {formatCents(pkg.baseAmountCents)}</option>)}</select></label><label>Expires (Central Time)<input name="expiresAt" type="datetime-local" /></label><p className="modal-help">The proposal total is taken from the selected package on the server.</p></> : null}
    {modal === 'show' ? <><label>Event title<input name="title" required defaultValue={editingShow?.title ?? ''} /></label><label>Venue<input name="venue" required defaultValue={editingShow?.venue ?? ''} /></label><div className="modal-row"><label>Starts (Central Time)<input type="datetime-local" name="startsAt" required defaultValue={editingShow ? chicagoLocal(editingShow.startsAt) : undefined} /></label><label>Ends (Central Time)<input type="datetime-local" name="endsAt" defaultValue={editingShow?.endsAt ? chicagoLocal(editingShow.endsAt) : undefined} /></label></div><label>Ticket URL<input type="url" name="ticketUrl" defaultValue={editingShow?.ticketUrl ?? ''} /></label><div className="modal-row"><label className="check-label"><input type="checkbox" name="guestListEnabled" defaultChecked={Boolean(editingShow?.guestListEnabled)} /> Enable guest list</label><label>Capacity<input type="number" min="1" name="guestListCapacity" defaultValue={editingShow?.guestListCapacity ?? ''} /></label></div></> : null}
    {modal === 'package' ? <><label>Package name<input name="name" required defaultValue={editingPackage?.name ?? ''} /></label><div className="modal-row"><label>Audience<select name="audience" defaultValue={editingPackage?.audience ?? 'wedding'}><option value="wedding">Wedding</option><option value="corporate">Corporate</option><option value="live">Live</option></select></label><label>Base amount (USD)<input name="amount" type="number" min="0" step="0.01" required defaultValue={editingPackage ? (editingPackage.baseAmountCents / 100).toFixed(2) : undefined} /></label></div><label>Description<textarea name="description" rows={4} required defaultValue={editingPackage?.description ?? ''} /></label></> : null}
    {modal === 'invite' ? <><label>Client group<select name="clientGroupId" required>{snapshot.clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></label><label>Email<input type="email" name="email" required /></label><label>Role<select name="role"><option value="client">Client</option><option value="partner">Partner</option><option value="planner">Planner</option><option value="parent">Parent / payer</option></select></label></> : null}
    {modal === 'revoke' ? <><label>Client group<select name="clientGroupId" required>{snapshot.clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></label><label>Member email<input type="email" name="email" required /></label><p className="modal-help">Access is disabled immediately. The membership record remains in the audit trail and can be restored with a new invitation.</p></> : null}
    {modal === 'payment' ? <><label>Booking<select name="bookingId" required>{snapshot.bookings.map(booking=><option key={booking.id} value={booking.id}>{booking.clientName} · {formatDate(booking.eventDate)}</option>)}</select></label><label>Existing unpaid milestone (optional)<select name="paymentId"><option value="">Create new</option>{snapshot.payments.filter(p=>['pending','overdue'].includes(p.status)).map(p=><option key={p.id} value={p.id}>{p.clientName} · {p.label} · {formatCents(p.amountCents)}</option>)}</select></label><label>Milestone label<input name="label" required maxLength={180}/></label><label>Amount (USD)<input name="amount" type="number" min="0.01" step="0.01" required/></label><label>Due (Central Time)<input name="dueAt" type="datetime-local" required/></label><label>Stripe Checkout session ID (optional)<input name="stripeSessionId" maxLength={240} autoComplete="off"/></label><p className="modal-help">Create the checkout with Stripe, then copy its session ID here. The booking total is server-owned; only a validated webhook can mark payment paid.</p></> : null}
    {modal === 'contract' ? <><label>Booking<select name="bookingId" required>{snapshot.bookings.map(booking=><option key={booking.id} value={booking.id}>{booking.clientName} · {booking.contractId ? 'Existing agreement' : 'New agreement'}</option>)}</select></label><label>Signing provider<input name="provider" required maxLength={120}/></label><label>Provider envelope ID<input name="externalId" required maxLength={240}/></label><label>Signer name<input name="signerName" required maxLength={160}/></label><label>Signer email<input name="signerEmail" type="email" maxLength={200} required/></label><p className="modal-help">Attach an envelope already created with your signing provider. Only its authenticated webhook can record signing. Sent agreements cannot be edited here.</p></> : null}
    {modal === 'staff' ? <><label>Display name<input name="displayName" required maxLength={160} /></label><label>Neon Auth account email<input type="email" name="email" required /></label><label>Verified Neon Auth user ID<input name="providerSubject" required minLength={6} maxLength={128} pattern="[A-Za-z0-9_\-]{6,128}" autoComplete="off" /></label><label>Role<select name="role"><option value="manager">Manager</option><option value="sales">Sales</option><option value="operations">Operations</option><option value="content">Content</option><option value="staff">Staff</option><option value="owner">Owner</option></select></label><p className="modal-help">Copy the verified email and user ID from the teammate’s /account page or Neon Auth Users. To bind an existing disabled teammate, enter the same email and their verified subject, then activate access from Team.</p></> : null}
    {validationError || error ? <p className="admin-error modal-error" role="alert"><CircleAlert aria-hidden="true" />{validationError || error}</p> : null}
    <footer><button className="admin-button subtle" type="button" onClick={close}>Cancel</button><button className="admin-button" type="submit" disabled={working}>{working ? 'Saving…' : 'Save'}</button></footer>
  </form></section></div>;
}
