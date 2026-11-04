import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, CalendarCheck2, MessageCircleMore, ShieldCheck, Sparkles } from 'lucide-react';
import { publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
import { AvailabilityForm } from './AvailabilityForm';

export function FunnelFrontDoor() {
  return (
    <div className="public-site mih-standard funnel-front">\n      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }} />
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="funnel-header">
        <Link href="/site" className="funnel-brand" aria-label="Make It Happen Entertainment — full website">
          <span className="funnel-brand-mark">MIH<span>.</span></span>
          <span>MAKE IT HAPPEN<br />ENTERTAINMENT</span>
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
              <p className="funnel-kicker">WEDDINGS / CORPORATE EVENTS / PRIVATE CELEBRATIONS</p>
              <h1 id="funnel-title">The right energy.<br /><em>Every detail considered.</em></h1>
              <p className="funnel-lead">Elevated DJ, emcee, and event entertainment for celebrations that deserve more than a playlist. Thoughtful preparation, genuine connection, and a room that feels like yours.</p>
              <div className="funnel-benefits" aria-label="Why work with DJ YS">
                <span><Sparkles aria-hidden="true" /> Tailored to your event</span>
                <span><CalendarCheck2 aria-hidden="true" /> Personal availability review</span>
                <span><ShieldCheck aria-hidden="true" /> No commitment to inquire</span>
              </div>
              <div className="funnel-paths">
                <Link href="/weddings">Explore wedding entertainment <ArrowUpRight aria-hidden="true" /></Link>
                <Link href="/corporate-events">Explore corporate events <ArrowUpRight aria-hidden="true" /></Link>
              </div>
              <div className="funnel-agent" aria-label="AI concierge">
                <div><MessageCircleMore aria-hidden="true" /><strong>Prefer a conversation?</strong></div>
                <p>Our concierge pilot is being tested. The form here is the verified way to send your event details.</p>
                {conciergePreview
                  ? <Link href="/retell-preview">Try the concierge in Preview <ArrowUpRight aria-hidden="true" /></Link>
                  : <a href="#start-inquiry">Start with your event details <ArrowUpRight aria-hidden="true" /></a>}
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
