import Link from 'next/link';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FileSignature,
  LayoutDashboard,
  MessagesSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';

const pipeline = [
  { label: 'New', count: 8 },
  { label: 'Qualified', count: 5 },
  { label: 'Proposal', count: 3 },
  { label: 'Confirmed', count: 6 },
];

export function OperationsPreview() {
  return (
    <section className="operations-preview" aria-labelledby="operations-title">
      <header className="operations-preview-header">
        <div>
          <p className="section-index">05 / THE OPERATING SYSTEM</p>
          <h2 id="operations-title">THE WEBSITE IS<br /><span>ONLY THE FRONT DOOR.</span></h2>
        </div>
        <div>
          <p>Behind the public experience is one real system for dates, leads, proposals, bookings, guest lists, client planning, documents, content, and follow-up.</p>
          <div className="hero-actions">
            <Link className="button primary" href="/admin">Open command center <ArrowRight aria-hidden="true" /></Link>
            <Link className="button secondary" href="/portal">View client portal</Link>
          </div>
        </div>
      </header>

      <div className="operations-shell" aria-label="DJ YS operating system preview">
        <aside className="operations-sidebar" aria-hidden="true">
          <div className="operations-mark"><span>DJ</span><b>YS</b></div>
          {[LayoutDashboard, CalendarDays, Users, FileSignature, MessagesSquare, ShieldCheck].map((Icon, index) => (
            <div key={index} className={index === 0 ? 'is-active' : ''}><Icon /><span>{['Overview', 'Calendar', 'CRM', 'Proposals', 'Portal', 'Claims'][index]}</span></div>
          ))}
        </aside>
        <div className="operations-workspace">
          <div className="operations-topline">
            <div><span>PRIVATE BUSINESS SYSTEM</span><strong>Good evening, Jordan.</strong></div>
            <b>LIVE DATA READY</b>
          </div>
          <div className="operations-metrics">
            <article><span>NEW INQUIRIES</span><strong>08</strong><small>+3 this week</small></article>
            <article><span>UPCOMING DATES</span><strong>12</strong><small>4 confirmed</small></article>
            <article><span>OPEN PROPOSALS</span><strong>03</strong><small>2 viewed</small></article>
            <article><span>PORTAL TASKS</span><strong>07</strong><small>3 due soon</small></article>
          </div>
          <div className="operations-body">
            <section className="operations-pipeline">
              <header><strong>Booking pipeline</strong><span>One accountable next step</span></header>
              <div>{pipeline.map((stage, index) => <article key={stage.label}><span>{stage.label}</span><strong>{stage.count}</strong><i style={{ width: `${46 + index * 15}%` }} /></article>)}</div>
            </section>
            <section className="operations-calendar-mini">
              <header><strong>Next on the master calendar</strong><span>All event types</span></header>
              <div>
                <article><time>FRI<br /><b>07</b></time><span><strong>Wedding consultation</strong><small>6:00 PM · Video call</small></span><i className="event-wedding" /></article>
                <article><time>SAT<br /><b>15</b></time><span><strong>Corporate gala</strong><small>5:00 PM · Minneapolis</small></span><i className="event-corporate" /></article>
                <article><time>FRI<br /><b>21</b></time><span><strong>Live residency</strong><small>10:00 PM · Twin Cities</small></span><i className="event-live" /></article>
              </div>
            </section>
          </div>
        </div>
      </div>

      <div className="revenue-lifecycle" aria-label="Booking revenue lifecycle">
        {['Inquiry', 'Human review', 'Proposal', 'Contract', 'Planning portal', 'Event', 'Review + referral'].map((step, index) => (
          <div key={step}><span>{String(index + 1).padStart(2, '0')}</span><strong>{step}</strong>{index < 6 ? <ArrowRight aria-hidden="true" /> : <CheckCircle2 aria-hidden="true" />}</div>
        ))}
      </div>
    </section>
  );
}
