'use client';

import Link from 'next/link';
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  FileText,
  LayoutDashboard,
  ListTodo,
  MessageSquare,
  Music2,
  Send,
  Users,
} from 'lucide-react';
import { type FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import type { PortalCapability } from '@/lib/authorization';
import type { PortalSnapshot } from '@/lib/portal-data';
import { BUSINESS_TIME_ZONE, dateForBusinessDisplay } from '@/lib/business-time';

type Tab = 'overview' | 'questionnaire' | 'timeline' | 'music' | 'vendors' | 'payments' | 'documents' | 'messages';
const tabs: Array<{ id: Tab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'questionnaire', label: 'Questionnaire', icon: ListTodo },
  { id: 'timeline', label: 'Timeline', icon: CalendarDays },
  { id: 'music', label: 'Music', icon: Music2 },
  { id: 'vendors', label: 'Vendors', icon: Users },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];
const money = (cents: number | undefined) => cents === undefined ? 'Not available' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
const date = (value: string | null, options?: Intl.DateTimeFormatOptions) => value ? new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TIME_ZONE, ...(options ?? { month: 'long', day: 'numeric', year: 'numeric' }) }).format(dateForBusinessDisplay(value)) : '—';
const time = (value: string | null) => value ? new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TIME_ZONE, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(dateForBusinessDisplay(value)) : '—';

export function ClientPortal() {
  const [snapshot, setSnapshot] = useState<PortalSnapshot | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const mutationPending = useRef(false);
  const pendingKeys = useRef(new Map<string, string>());
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState('');
  const errorRef = useRef<HTMLDivElement>(null);
  const [notice, setNotice] = useState('');
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [capabilities, setCapabilities] = useState<PortalCapability[]>([]);

  useEffect(() => {
    if (!error || !errorRef.current) return;
    errorRef.current.focus({ preventScroll: true });
    errorRef.current.scrollIntoView({ behavior: 'auto', block: 'nearest' });
  }, [error]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/portal/snapshot', { cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        const data = await response.json() as { snapshot?: PortalSnapshot; capabilities?: PortalCapability[]; demo?: boolean; error?: string };
        if (!response.ok || !data.snapshot) throw new Error(data.error ?? 'Portal data is unavailable.');
        setSnapshot(data.snapshot);
        setCapabilities(data.capabilities ?? []);
        setDemo(Boolean(data.demo));
        setBookingId(data.snapshot.bookings[0]?.id ?? null);
      })
      .catch((reason: unknown) => { if (!(reason instanceof DOMException && reason.name === 'AbortError')) setError(reason instanceof Error ? reason.message : 'Portal data is unavailable.'); })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const allowed = useMemo(() => new Set(capabilities), [capabilities]);

  const booking = snapshot?.bookings.find((item) => item.id === bookingId) ?? snapshot?.bookings[0] ?? null;
  const questionnaire = useMemo(() => {
    if (!booking) return {} as Record<string, unknown>;
    try { return JSON.parse(booking.questionnaire.responseJson) as Record<string, unknown>; } catch { return {}; }
  }, [booking]);

  const run = async (command: Record<string, unknown>, success: string, previewApply?: (current: PortalSnapshot) => PortalSnapshot) => {
    if (!snapshot || mutationPending.current) return false;
    const commandType = typeof command.type === 'string' ? command.type as PortalCapability : null;
    if (!commandType || !allowed.has(commandType)) {
      setError('Your portal role cannot perform that action.');
      return false;
    }
    mutationPending.current = true;
    setWorking(true);
    setError('');
    setNotice('');
    if (demo) {
      setSnapshot(previewApply ? previewApply(structuredClone(snapshot)) : snapshot);
      setNotice(`${success} Preview mode kept the change in this session only.`);
      setWorking(false);
      mutationPending.current = false;
      return true;
    }
    try {
      const fingerprint = JSON.stringify(command);
      const submissionKey = pendingKeys.current.get(fingerprint) ?? crypto.randomUUID();
      pendingKeys.current.set(fingerprint, submissionKey);
      const response = await fetch('/api/portal/command', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...command, submissionKey }) });
      const data = await response.json() as { ok?: boolean; snapshot?: PortalSnapshot; capabilities?: PortalCapability[]; error?: string; refreshRequired?: boolean };
      if (!response.ok || !data.ok) throw new Error(data.error ?? 'Update failed.');
      pendingKeys.current.delete(fingerprint);
      if (data.snapshot) setSnapshot(data.snapshot);
      else if (previewApply) setSnapshot(previewApply(structuredClone(snapshot)));
      setCapabilities(data.capabilities ?? capabilities);
      setNotice(data.refreshRequired ? `${success} Refresh the portal to load the latest records.` : success);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Update failed.');
      return false;
    } finally { mutationPending.current = false; setWorking(false); }
  };

  const chooseClientGroup = async (clientGroupId: number) => {
    if (mutationPending.current) return;
    setWorking(true);
    setError('');
    try {
      const response = await fetch(`/api/portal/snapshot?clientGroupId=${clientGroupId}`, { cache: 'no-store' });
      const data = await response.json() as { snapshot?: PortalSnapshot; capabilities?: PortalCapability[]; error?: string };
      if (!response.ok || !data.snapshot) throw new Error(data.error ?? 'This client group could not be opened.');
      setSnapshot(data.snapshot);
      setCapabilities(data.capabilities ?? []);
      setBookingId(data.snapshot.bookings[0]?.id ?? null);
      setNotice('');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'This client group could not be opened.'); }
    finally { setWorking(false); }
  };

  if (loading) return <main className="portal-loading"><div><span /><strong>Opening your planning portal…</strong></div></main>;
  if (error && !snapshot) return <main className="portal-access"><div><CircleAlert aria-hidden="true" /><h1>Portal unavailable</h1><p>{error}</p><Link className="button primary" href="/sign-in?redirect_url=%2Fportal">Sign in</Link></div></main>;
  if (!snapshot || !booking) return <main className="portal-access"><div><CalendarDays aria-hidden="true"/><h1>No event is linked to this account.</h1><p>Use the account that received your invitation, or contact the DJ YS team to check your access.</p>{snapshot && snapshot.clientGroups.length > 1 ? <label>Client group<select disabled={working} value={snapshot.clientGroup.id} onChange={(event) => void chooseClientGroup(Number(event.target.value))}>{snapshot.clientGroups.map((group) => <option key={group.id} value={group.id}>{group.name} · {group.role}</option>)}</select></label> : null}<Link className="button primary" href="/contact">Contact DJ YS</Link></div></main>;

  return <div className="client-portal">
    <header className="portal-header"><Link className="portal-brand" href="/"><span>DJ</span><b>YS</b><small>CLIENT PORTAL</small></Link><div><span>{snapshot.user.displayName}</span><small>{snapshot.user.role} · {snapshot.user.email}</small>{!demo ? <Link href="/sign-out?return_to=%2F" prefetch={false}>Sign out</Link> : null}</div></header>
    {demo ? <div className="portal-demo"><CircleAlert aria-hidden="true" /><span>Preview workspace. Changes are kept only for this session.</span></div> : null}
    {notice ? <div className="portal-notice" role="status"><CheckCircle2 aria-hidden="true" />{notice}</div> : null}
    {error ? <div ref={errorRef} className="portal-error" role="alert" tabIndex={-1}><CircleAlert aria-hidden="true" />{error}</div> : null}
    <div className="portal-layout">
      <aside className="portal-sidebar"><div className="portal-event-summary"><span>{snapshot.clientGroup.eventType}</span><h1>{snapshot.clientGroup.name}</h1><p>{date(booking.eventDate)}</p><strong>{booking.venue ?? 'Venue pending'}</strong></div>{snapshot.clientGroups.length > 1 ? <label>Client group<select disabled={working} value={snapshot.clientGroup.id} onChange={(event) => void chooseClientGroup(Number(event.target.value))}>{snapshot.clientGroups.map((group) => <option key={group.id} value={group.id}>{group.name} · {group.role}</option>)}</select></label> : null}{snapshot.bookings.length > 1 ? <label>Event<select value={booking.id} onChange={(event) => setBookingId(Number(event.target.value))}>{snapshot.bookings.map((item) => <option key={item.id} value={item.id}>{date(item.eventDate)} · {item.venue ?? 'Event'}</option>)}</select></label> : null}<nav aria-label="Planning portal">{tabs.filter(({ id }) => id !== 'payments' || booking.payments !== undefined).map(({ id, label, icon: Icon }) => <button key={id} type="button" className={tab === id ? 'is-active' : ''} aria-pressed={tab === id} onClick={() => setTab(id)}><Icon aria-hidden="true" />{label}</button>)}</nav><button className="portal-help" type="button" aria-pressed={tab === 'messages'} onClick={() => setTab('messages')}><MessageSquare aria-hidden="true" /><span><strong>Need help?</strong><small>Message the DJ YS team</small></span></button></aside>
      <main className="portal-main">
        {tab === 'overview' ? <PortalOverview snapshot={snapshot} booking={booking} setTab={setTab} canEditQuestionnaire={allowed.has('questionnaire.save')} /> : null}
        {tab === 'questionnaire' ? <QuestionnaireView key={`${snapshot.clientGroup.id}:${booking.id}`} booking={booking} initial={questionnaire} working={working} canEdit={allowed.has('questionnaire.save')} run={run} /> : null}
        {tab === 'timeline' ? <TimelineView booking={booking} working={working} canEdit={allowed.has('timeline.status')} run={run} /> : null}
        {tab === 'music' ? <MusicView snapshot={snapshot} booking={booking} working={working} canAdd={allowed.has('music.add')} run={run} /> : null}
        {tab === 'vendors' ? <VendorsView booking={booking} /> : null}
        {tab === 'payments' && booking.payments !== undefined ? <PaymentsView booking={booking} setTab={setTab} /> : null}
        {tab === 'documents' ? <DocumentsView booking={booking} /> : null}
        {tab === 'messages' ? <MessagesView snapshot={snapshot} booking={booking} working={working} canSend={allowed.has('message.send')} run={run} /> : null}
      </main>
    </div>
  </div>;
}

type Booking = PortalSnapshot['bookings'][number];

function PortalOverview({ snapshot, booking, setTab, canEditQuestionnaire }: { snapshot: PortalSnapshot; booking: Booking; setTab: (tab: Tab) => void; canEditQuestionnaire: boolean }) {
  const complete = booking.timeline.filter((item) => item.status === 'complete').length;
  const progress = Math.min(100, Math.round(((booking.questionnaire.status === 'submitted' ? 3 : booking.questionnaire.status === 'draft' ? 1 : 0) + complete + Math.min(booking.music.length, 5)) / Math.max(12, booking.timeline.length + 8) * 100));
  return <div><header className="portal-page-header"><span>WELCOME BACK</span><h2>Plan the night without the chaos.</h2><p>Everything DJ YS, your planner, and the event team need lives in one controlled workspace.</p></header><section className="portal-progress-card"><div><span>Planning progress</span><strong>{progress}%</strong></div><div className="portal-progress" role="progressbar" aria-label="Planning progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div><p>{booking.questionnaire.status === 'submitted' ? 'Questionnaire submitted' : canEditQuestionnaire ? 'Finish the questionnaire' : 'Questionnaire in progress'} · {complete}/{booking.timeline.length} timeline items complete · {booking.music.length} music requests</p></section><div className="portal-dashboard-grid"><button type="button" onClick={() => setTab('questionnaire')}><ListTodo aria-hidden="true" /><span><strong>Questionnaire</strong><small>{booking.questionnaire.status.replaceAll('_', ' ')}</small></span><b>→</b></button><button type="button" onClick={() => setTab('timeline')}><CalendarDays aria-hidden="true" /><span><strong>Timeline</strong><small>{booking.timeline.length} moments</small></span><b>→</b></button><button type="button" onClick={() => setTab('music')}><Music2 aria-hidden="true" /><span><strong>Music</strong><small>{booking.music.length} requests</small></span><b>→</b></button><button type="button" onClick={() => setTab('vendors')}><Users aria-hidden="true" /><span><strong>Vendor team</strong><small>{booking.vendors.length} contacts</small></span><b>→</b></button></div><div className="portal-two-column"><section className="portal-panel"><header><h3>Next moments</h3><button type="button" onClick={() => setTab('timeline')}>View timeline</button></header><div className="portal-timeline-mini">{booking.timeline.slice(0, 4).map((item) => <div key={item.id}><time>{time(item.startAt)}</time><span className={`timeline-dot timeline-${item.status}`} /><div><strong>{item.title}</strong><small>{item.owner ?? 'Owner pending'}</small></div></div>)}</div></section><section className="portal-panel"><header><h3>Commercial status</h3>{booking.payments !== undefined && <button type="button" onClick={() => setTab('payments')}>View payments</button>}</header><dl className="portal-commercial"><div><dt>Contract</dt><dd>{booking.contractStatus.replaceAll('_', ' ')}</dd></div>{booking.paymentStatus !== undefined && <div><dt>Payment</dt><dd>{booking.paymentStatus.replaceAll('_', ' ')}</dd></div>}{booking.balanceDueCents !== undefined && <div><dt>Balance</dt><dd>{money(booking.balanceDueCents)}</dd></div>}<div><dt>Event</dt><dd>{snapshot.clientGroup.status}</dd></div></dl></section></div></div>;
}

function QuestionnaireView({ booking, initial, working, canEdit, run }: { booking: Booking; initial: Record<string, unknown>; working: boolean; canEdit: boolean; run: (command: Record<string, unknown>, success: string, previewApply?: (current: PortalSnapshot) => PortalSnapshot) => Promise<boolean> }) {
  const [form, setForm] = useState<Record<string, string>>(() => ({ coupleNames: String(initial.coupleNames ?? ''), ceremonyStart: String(initial.ceremonyStart ?? ''), receptionEnd: String(initial.receptionEnd ?? ''), vibe: String(initial.vibe ?? ''), announcements: String(initial.announcements ?? ''), pronouncingNames: String(initial.pronouncingNames ?? ''), specialNotes: String(initial.specialNotes ?? '') }));
  const [expectedVersion, setExpectedVersion] = useState(booking.questionnaire.version);
  const save = (submit: boolean) => void run({ type: 'questionnaire.save', bookingId: booking.id, response: form, submit, expectedVersion }, submit ? 'Questionnaire submitted.' : 'Questionnaire saved.', (current) => { const target = current.bookings.find((item) => item.id === booking.id); if (target) target.questionnaire = { ...target.questionnaire, version: expectedVersion + 1, status: submit ? 'submitted' : 'draft', responseJson: JSON.stringify(form) }; return current; }).then((saved) => { if (saved) setExpectedVersion((version) => version + 1); });
  const field = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));
  return <div><header className="portal-page-header"><span>EVENT QUESTIONNAIRE</span><h2>Give DJ YS the full picture.</h2><p>{canEdit ? 'Save at any time. Submitting sends this version for review; it does not silently change final event details.' : 'Shared for reference. The client, partner, or planner can update these answers.'}</p></header><form className="portal-form" noValidate onSubmit={(event) => { event.preventDefault(); if (canEdit) save(true); }}><div className="portal-form-grid"><label>Couple / client names<input disabled={!canEdit || working} value={form.coupleNames} onChange={(event) => field('coupleNames', event.target.value)} /></label><label>Ceremony start<input disabled={!canEdit || working} value={form.ceremonyStart} onChange={(event) => field('ceremonyStart', event.target.value)} placeholder="4:30 PM" /></label><label>Reception end<input disabled={!canEdit || working} value={form.receptionEnd} onChange={(event) => field('receptionEnd', event.target.value)} placeholder="11:30 PM" /></label><label>Name pronunciation<input disabled={!canEdit || working} value={form.pronouncingNames} onChange={(event) => field('pronouncingNames', event.target.value)} /></label></div><label>Describe the room and the energy you want<textarea disabled={!canEdit || working} rows={5} style={{ resize: 'none' }} value={form.vibe} onChange={(event) => field('vibe', event.target.value)} /></label><label>Required announcements / introductions<textarea disabled={!canEdit || working} rows={4} style={{ resize: 'none' }} value={form.announcements} onChange={(event) => field('announcements', event.target.value)} /></label><label>Anything sensitive, private, or easy to miss?<textarea disabled={!canEdit || working} rows={4} style={{ resize: 'none' }} value={form.specialNotes} onChange={(event) => field('specialNotes', event.target.value)} /></label>{canEdit ? <footer><button type="button" className="portal-button secondary" disabled={working} onClick={() => save(false)}>Save draft</button><button type="submit" className="portal-button primary" disabled={working}>{working ? 'Saving…' : 'Submit questionnaire'}</button></footer> : null}</form></div>;
}

function TimelineView({ booking, working, canEdit, run }: { booking: Booking; working: boolean; canEdit: boolean; run: (command: Record<string, unknown>, success: string, previewApply?: (current: PortalSnapshot) => PortalSnapshot) => Promise<boolean> }) {
  return <div><header className="portal-page-header"><span>SHARED TIMELINE</span><h2>One run of show. No crossed wires.</h2><p>{canEdit ? 'DJ YS, your planner, venue, and key vendors work from the same sequence.' : 'Shared for reference. Timeline status changes are limited to the client, partner, and planner roles.'}</p></header><section className="portal-panel timeline-full">{booking.timeline.map((item) => <article key={item.id}><time><strong>{time(item.startAt)}</strong><span>{item.durationMinutes} min</span></time><span className={`timeline-dot timeline-${item.status}`} /><div><small>{item.category.replaceAll('_', ' ')}</small><h3>{item.title}</h3><p>{item.notes ?? 'No notes yet.'}</p><span>{item.owner ?? 'Owner pending'}</span></div>{canEdit ? <select aria-label={`Status for ${item.title}`} value={item.status} disabled={working} onChange={(event) => void run({ type: 'timeline.status', bookingId: booking.id, itemId: item.id, status: event.target.value }, `${item.title} updated.`, (current) => { const target = current.bookings.find((entry) => entry.id === booking.id)?.timeline.find((entry) => entry.id === item.id); if (target) target.status = event.target.value; return current; })}><option value="planned">Planned</option><option value="confirmed">Confirmed</option><option value="complete">Complete</option></select> : <span className="status-pill">{item.status}</span>}</article>)}</section></div>;
}

function MusicView({ snapshot, booking, working, canAdd, run }: { snapshot: PortalSnapshot; booking: Booking; working: boolean; canAdd: boolean; run: (command: Record<string, unknown>, success: string, previewApply?: (current: PortalSnapshot) => PortalSnapshot) => Promise<boolean> }) {
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; if (!form.checkValidity()) { form.querySelector<HTMLElement>(':invalid')?.focus(); return; } const data = new FormData(form); const request = { type: 'music.add', bookingId: booking.id, song: String(data.get('song')), artist: String(data.get('artist') || '') || null, requestType: String(data.get('requestType')), moment: String(data.get('moment') || '') || null, notes: String(data.get('notes') || '') || null }; void run(request, 'Music request added.', (current) => { current.bookings.find((item) => item.id === booking.id)?.music.push({ id: Date.now(), song: String(request.song), artist: request.artist, requestType: String(request.requestType), moment: request.moment, requestedBy: snapshot.user.email, notes: request.notes, status: 'requested' }); return current; }).then((saved) => { if (saved) form.reset(); }); };
  const groups = ['must_play', 'special_moment', 'play_if_possible', 'do_not_play'];
  return <div><header className="portal-page-header"><span>MUSIC PLANNING</span><h2>Your taste, organized for a real room.</h2><p>Requests guide the plan; DJ YS still reads the room and protects the full-night energy.</p></header><div className="portal-two-column music-layout">{canAdd ? <form className="portal-form compact" onSubmit={submit} noValidate><h3>Add a song</h3><label>Song<input name="song" required /></label><label>Artist<input name="artist" /></label><label>Request type<select name="requestType"><option value="must_play">Must play</option><option value="special_moment">Special moment</option><option value="play_if_possible">Play if possible</option><option value="do_not_play">Do not play</option></select></label><label>Moment<input name="moment" placeholder="First dance, entrance, last song…" /></label><label>Notes<textarea name="notes" rows={3} style={{ resize: 'none' }} /></label><button className="portal-button primary" type="submit" disabled={working}>Add request</button></form> : null}<div className="music-groups">{groups.map((group) => <section key={group}><header><h3>{group.replaceAll('_', ' ')}</h3><span>{booking.music.filter((item) => item.requestType === group).length}</span></header>{booking.music.filter((item) => item.requestType === group).map((item) => <article key={item.id}><Music2 aria-hidden="true" /><div><strong>{item.song}</strong><span>{item.artist ?? 'Artist not listed'}{item.moment ? ` · ${item.moment}` : ''}</span></div><small>{item.status}</small></article>)}</section>)}</div></div></div>;
}

function VendorsView({ booking }: { booking: Booking }) {
  return <div><header className="portal-page-header"><span>VENDOR TEAM</span><h2>Everyone who affects the run of show.</h2><p>Use this list for planning coordination. Financial and restricted details stay hidden by role.</p></header><div className="vendor-grid">{booking.vendors.map((vendor) => <section className="portal-panel" key={vendor.id}><span>{vendor.vendorType}</span><h3>{vendor.company}</h3><p>{vendor.contactName ?? 'Contact pending'}</p>{vendor.email ? <a href={`mailto:${vendor.email}`}>{vendor.email}</a> : <span>No email</span>}<small>{vendor.phone ?? ''}</small><em>{vendor.notes ?? ''}</em></section>)}</div></div>;
}

function PaymentsView({ booking, setTab }: { booking: Booking; setTab: (tab: Tab) => void }) {
  if (booking.payments === undefined || booking.paymentStatus === undefined) return null;
  return <div><header className="portal-page-header"><span>PAYMENT STATUS</span><h2>Clear milestones. No card data in this Site.</h2><p>This portal tracks approved amounts, due dates, receipts, and reconciliation. Payment collection happens through the separately issued provider link after contract approval.</p></header><div className="portal-notice"><CircleAlert aria-hidden="true" />For security, this portal does not collect card details or initiate a transaction.</div><section className="portal-payment-summary"><div><span>Total investment</span><strong>{money(booking.totalAmountCents)}</strong></div><div><span>Remaining balance</span><strong>{money(booking.balanceDueCents)}</strong></div><div><span>Status</span><strong>{booking.paymentStatus.replaceAll('_', ' ')}</strong></div></section><section className="portal-panel"><div className="payment-timeline">{booking.payments.map((payment) => <article key={payment.id}><span className={`payment-node payment-${payment.status}`} /><div><strong>{payment.label}</strong><small>Due {date(payment.dueAt)}</small></div><b>{money(payment.amountCents)}</b><span>{payment.status}</span></article>)}</div><footer className="portal-payment-help"><p>Missing a receipt or payment link?</p><button className="portal-button primary" type="button" onClick={() => setTab('messages')}><MessageSquare aria-hidden="true" /> Message the DJ YS team</button></footer></section></div>;
}

function DocumentsView({ booking }: { booking: Booking }) {
  return <div><header className="portal-page-header"><span>DOCUMENTS</span><h2>Your event documents.</h2><p>Files shared with your role appear here.</p></header><section className="portal-panel document-list">{booking.documents.map((document) => <a key={document.id} href={`/api/files/download?id=${document.id}`}><FileText aria-hidden="true" /><div><strong>{document.name}</strong><span>{document.documentType} · added {date(document.createdAt)}</span></div><b>Download</b></a>)}</section></div>;
}

function MessagesView({ snapshot, booking, working, canSend, run }: { snapshot: PortalSnapshot; booking: Booking; working: boolean; canSend: boolean; run: (command: Record<string, unknown>, success: string, previewApply?: (current: PortalSnapshot) => PortalSnapshot) => Promise<boolean> }) {
  const send = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const form = event.currentTarget; if (!form.checkValidity()) { form.querySelector<HTMLElement>(':invalid')?.focus(); return; } const body = String(new FormData(form).get('body') ?? ''); void run({ type: 'message.send', bookingId: booking.id, body }, 'Message sent.', (current) => { current.bookings.find((item) => item.id === booking.id)?.messages.push({ id: Date.now(), senderEmail: snapshot.user.email, body, createdAt: new Date().toISOString() }); return current; }).then((saved) => { if (saved) form.reset(); }); };
  return <div><header className="portal-page-header"><span>MESSAGES</span><h2>Keep decisions attached to the event.</h2><p>Messages here become part of the planning record instead of disappearing inside separate text threads.</p></header><section className="portal-panel message-thread">{booking.messages.map((message) => <article key={message.id} className={message.senderEmail === snapshot.user.email ? 'is-mine' : ''}><header><strong>{message.senderEmail === snapshot.user.email ? 'You' : message.senderEmail}</strong><time>{date(message.createdAt, { month: 'short', day: 'numeric' })} · {time(message.createdAt)}</time></header><p>{message.body}</p></article>)}</section>{canSend ? <form className="portal-message-form" onSubmit={send} noValidate><label><span className="sr-only">Message</span><textarea name="body" rows={3} required style={{ resize: 'none' }} placeholder="Write a planning message…" /></label><button className="portal-button primary" type="submit" disabled={working}><Send aria-hidden="true" /> Send</button></form> : null}</div>;
}
