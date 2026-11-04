import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, CalendarCheck2, MessageCircleMore, ShieldCheck, Sparkles } from 'lucide-react';
import { publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
import { AvailabilityForm } from './AvailabilityForm';

export function FunnelFrontDoor({ conciergeEnabled = false }: { conciergeEnabled?: boolean }) {
  return (
    <div className="public-site mih-standard funnel-front">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }} />
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="funnel-header">
        <Link href="/site" className="funnel-brand" aria-label="DJ YS — full website">
          <span className="funnel-brand-mark">DJ YS</span>
          <span>JORDAN<br />TOWNSEND</span>
        </Link>
        <nav aria-label="Primary navigation">
          <Link href="/weddings">Weddings</Link>
          <Link href="/corporate-events">Corporate</Link>
          <Link className="funnel-nav-site" href="#start-inquiry">Check availability <ArrowUpRight aria-hidden="true" /></Link>
        </nav>
      </header>

      <main id="main">
        <section className="funnel-hero" aria-labelledby="funnel-title">
          <div className="funnel-story">
            <div className="funnel-hero-visual">
              <Image src="/media/dj-ys-event-02.jpg" alt="DJ YS preparing music equipment for an event" fill priority quality={78} sizes="(max-width: 900px) 100vw, 56vw" />
              <div className="funnel-hero-shade" aria-hidden="true" />
              <span className="funnel-image-note">Experience. Preparation. Atmosphere.</span>
            </div>
            <div className="funnel-story-content">
              <p className="funnel-kicker">JORDAN TOWNSEND · MINNEAPOLIS / ST. PAUL</p>
              <h1 id="funnel-title">DJ YS.<br /><em>Make the room move.</em></h1>
              <p className="funnel-lead">Wedding and corporate DJ + emcee services, shaped around your people, your program, and the room in front of you.</p>
              <p className="funnel-credentials">Official DJ for the Minnesota Wild, the PWHL Minnesota Frost, and B Different.</p>
              <p className="funnel-residency">Thursdays at The Dog House Bar &amp; Grill · Maplewood, Minnesota</p>
              <a className="funnel-primary-cta" href="#start-inquiry">
                Check availability for your event <ArrowUpRight aria-hidden="true" />
              </a>
              <p className="funnel-cta-note">A personal reply. Your date is not reserved by sending an inquiry.</p>
              <div className="funnel-benefits" aria-label="Why work with DJ YS">
                <span><Sparkles aria-hidden="true" /> Tailored to your event</span>
                <span><CalendarCheck2 aria-hidden="true" /> Personal availability review</span>
                <span><ShieldCheck aria-hidden="true" /> No commitment to inquire</span>
              </div>
              <div className="funnel-paths">
                <Link href="/booking?event=wedding">Check your wedding date <ArrowUpRight aria-hidden="true" /></Link>
                <Link href="/booking?event=corporate">Send a corporate event brief <ArrowUpRight aria-hidden="true" /></Link>
              </div>
              <div className="funnel-agent" aria-label="Event conversation options">
                <div><MessageCircleMore aria-hidden="true" /><strong>Prefer to talk it through?</strong></div>
                <p>Use the public concierge to organize your event brief, or send the inquiry form for a personal response.</p>
                {conciergeEnabled ? <Link href="/concierge">Talk with the AI concierge <ArrowUpRight aria-hidden="true" /></Link> : <a href="#start-inquiry">Start your event inquiry <ArrowUpRight aria-hidden="true" /></a>}
              </div>
            </div>
          </div>

          <aside className="funnel-booking" id="start-inquiry" aria-label="Start your event inquiry">
            <p className="funnel-form-eyebrow">01 / START HERE</p>
            <h2>Tell us about<br /><em>your event.</em></h2>
            <p className="funnel-form-lead">Share the occasion, date, and how to reach you. We&apos;ll follow up personally about availability and next steps.</p>
            <AvailabilityForm presentation="continuous" initialEventType="" />
          </aside>
        </section>

        <section className="funnel-segments" aria-label="Our specialties">
          <article>
            <p>WEDDINGS & CELEBRATIONS</p>
            <h2>Every moment, unmistakably yours.</h2>
            <p>From the ceremony to the last dance, music and hosting shaped around your people, your vision, and the energy of the room.</p>
            <Link href="/booking?event=wedding">Check your wedding date <ArrowUpRight aria-hidden="true" /></Link>
          </article>
          <article>
            <p>CORPORATE & LIVE EVENTS</p>
            <h2>Energy that understands the room.</h2>
            <p>Professional event entertainment for brand experiences, galas, and team celebrations—coordinated with the people running the show.</p>
            <Link href="/booking?event=corporate">Send a corporate event brief <ArrowUpRight aria-hidden="true" /></Link>
          </article>
        </section>
        <nav className="funnel-more-events" aria-label="Other event types">
          <span>Also celebrating something else?</span>
          <Link href="/private-parties">Private parties <ArrowUpRight aria-hidden="true" /></Link>
          <Link href="/proms">Proms &amp; school dances <ArrowUpRight aria-hidden="true" /></Link>
        </nav>
        <aside className="funnel-source-proof" aria-label="Live performance example">
          <p>FROM THE DJ BOOTH TO THE DANCE FLOOR</p>
          <span>See a real DJ YS arena performance on the artist&apos;s original Instagram reel.</span>
          <a href="https://www.instagram.com/reel/DC0RohbuZUP/" target="_blank" rel="noopener noreferrer">
            Watch DJ YS live <ArrowUpRight aria-hidden="true" />
          </a>
        </aside>

        <section className="funnel-followup">
          <p>MAKE IT HAPPEN ENTERTAINMENT / DJ YS</p>
          <h2>One conversation.<br /><em>A night worth remembering.</em></h2>
          <Link href="#start-inquiry">Request a personal availability review <ArrowUpRight aria-hidden="true" /></Link>
        </section>
      </main>
      <footer className="funnel-footer">
        <span>© 2026 DJ YS · Twin Cities, Minnesota · Travel inquiries welcome</span>
        <nav aria-label="Footer navigation">
          <Link href="/site">Full DJ YS website</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </footer>
    </div>
  );
}
