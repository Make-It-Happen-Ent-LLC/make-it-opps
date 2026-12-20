'use client';
/* eslint-disable @next/next/no-html-link-for-pages -- vinext public routes use full-document navigation for reliability. */
import Image from 'next/image';
import { WorldSelector } from './WorldSelector';
import { ArrowUpRight, Play } from 'lucide-react';
import { ScrollVideo } from './ScrollVideo';
import { AvailabilityForm } from './AvailabilityForm';
const sourceNotes = [
  {
    source: 'Instagram / behind the scenes',
    title: 'Inside a Wild game night.',
    body: 'A first-person look at the arena routine, from arriving hours before puck drop to reading the building live.',
    href: 'https://www.instagram.com/dj_ys/reel/CRrRRzFBZAd/',
  },
  {
    source: 'Stadium DJ of the Week',
    title: 'The room behind the role.',
    body: 'Jordan Townsend talks about joining the Minnesota Wild in 2020, learning hockey from inside the arena, and building energy for the crowd.',
    href: 'https://sportplaylists.com/stadium-dj-of-the-week-71-jordan-townsend-minnesota-wild/',
  },
  {
    source: 'Make It Happen Entertainment',
    title: 'The full first-party story.',
    body: 'DJ YS’s own business profile connects weddings and private events with corporate rooms, clubs, and Minnesota sports.',
    href: 'https://www.makeithappenentllc.com/',
  },
  {
    source: 'MicDrop Entertainment',
    title: 'Talent and booking history.',
    body: 'A booking profile covering national touring, international appearances, corporate events, and the Minnesota Wild role.',
    href: 'https://www.micdropentertainment.com/talent-content/dj-ys',
  },
] as const;

const officialSocials = [
  { label: 'Instagram', href: 'https://www.instagram.com/dj_ys/' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@dj_ys' },
  { label: 'YouTube', href: 'https://www.youtube.com/djyoungstar651' },
  { label: 'Facebook', href: 'https://www.facebook.com/YoungStar651' },
] as const;


// JORDAN TOWNSEND / DJ YS
export function PerformanceJourney({ showCredentialAssets }: { showCredentialAssets: boolean }) {
 return <div className="restored-home" data-credential-assets={showCredentialAssets}>
  <section className="rh-hero" aria-labelledby="gateway-title">
   <Image className="rh-portrait" src={showCredentialAssets ? '/media/dj-ys-wild-on-ice.webp' : '/media/archive/ys-live-stage.webp'} alt={showCredentialAssets ? 'DJ YS standing on the ice in a Minnesota Wild arena' : 'DJ YS performing on an outdoor stage before a crowd'} fill preload unoptimized sizes="100vw" />
   <div className="rh-hero-shade" aria-hidden="true" />
    <div className="rh-hero-mark"><Image src="/media/ys-monogram-gold-trim.webp" alt="DJ YS monogram" width={602} height={900} priority unoptimized /></div>
   <div className="rh-hero-copy">

    <p className="rh-kicker">JORDAN TOWNSEND / DJ YS</p>
    <h1 id="gateway-title">{showCredentialAssets ? 'ARENA TESTED.' : 'LIVE INSTINCT.'}<br /><em>EVERY ROOM.</em></h1>
    <p className="rh-lede">Live crowd instinct for sports, corporate events, stages, weddings, and private celebrations.</p>
    <div className="rh-actions"><a className="rh-button" href="/booking">Check availability <ArrowUpRight aria-hidden="true" /></a><a className="rh-link" href="/media">Watch DJ YS <Play aria-hidden="true" /></a></div>
    <a className="rh-wedding-door" href="/weddings"><span className="rh-door-photo"><Image src="/media/weddings/website-select-couple-moment-poster.webp" alt="A couple shares a first dance with guests watching" fill unoptimized sizes="150px" /></span><span><small>Weddings · Make It Happen Entertainment</small><strong>Your people. Your soundtrack.</strong><b>Enter weddings <ArrowUpRight aria-hidden="true" /></b></span></a>
   </div>
   <div className="rh-hero-foot"><span>Twin Cities and beyond</span><span>Sports · Corporate · Live · Weddings</span><a href="/media"><Play aria-hidden="true" /> Watch DJ YS</a></div>
  </section>
  <WorldSelector showCredentialAssets={showCredentialAssets} />
  <section className="rh-arena ys5-credential" aria-labelledby="arena-title">
   <figure><Image src={showCredentialAssets ? '/media/field-notes/arena-booth.webp' : '/media/archive/ys-live-stage.webp'} alt={showCredentialAssets ? 'DJ YS at his Minnesota Wild arena booth' : 'DJ YS performing on an outdoor stage before a crowd'} fill unoptimized sizes="(max-width: 760px) 100vw, 60vw" /></figure>
   <div><p className="rh-kicker">{showCredentialAssets ? 'GAME NIGHT / MINNESOTA WILD' : 'LIVE STAGE / DJ YS ARCHIVE'}</p><h2 id="arena-title">Built for<br /><em>the big room.</em></h2><p>{showCredentialAssets ? 'The timing. The anticipation. The moment a building comes alive. Step inside Jordan’s documented Minnesota Wild experience.' : 'From stages to celebrations, Jordan brings timing, music sense, and close attention to the audience in front of him.'}</p><a className="rh-link" href={showCredentialAssets ? '/sports' : '/live'}>{showCredentialAssets ? 'Inside game night' : 'Inside live performance'} <ArrowUpRight aria-hidden="true" /></a></div>
  </section>
  <section className="rh-archive" aria-labelledby="archive-title">
   <header><div><p className="rh-kicker">REAL ROOMS. REAL ENERGY.</p><h2 id="archive-title">When the<br />{' '}<em>room answers.</em></h2></div><a className="rh-link" href="/media">Watch the archive <Play aria-hidden="true" /></a></header>
   <div className="rh-film"><figure className="rh-film-wide"><Image src="/media/field-notes/soundset-stage.webp" alt="DJ YS performing at Soundset in front of a festival crowd" fill unoptimized sizes="(max-width: 760px) 100vw, 65vw" /><figcaption>Soundset · Live stage</figcaption></figure><figure><Image src="/media/field-notes/club-booth.webp" alt="DJ YS performing from a nightclub booth" fill unoptimized sizes="(max-width: 760px) 100vw, 35vw" /><figcaption>After dark · In the booth</figcaption></figure></div>
   <p className="rh-media-note">Photography shown here comes from the supplied DJ YS media archive.</p>
  </section>
  <section className="performance-film" id="performance-film" aria-label="DJ YS live performance film"><div className="performance-film-stage"><ScrollVideo src="/media/archive/reel-14.mp4" poster="/media/archive/poster-14.webp" label="DJ YS mixing in a live nightclub" captions="/media/dj-ys-performance-captions.vtt" /><div className="performance-film-shade" aria-hidden="true" /><div className="performance-film-copy"><h2>IN THE<br /><em>MIX.</em></h2><p>Real rooms. Real energy.</p></div></div></section>
  <section className="rh-corporate"><div><p className="rh-kicker">CORPORATE + SPECIAL EVENTS</p><h2>Your brand.<br />{' '}<em>His instinct.</em></h2><p>Music that fits your audience. Cues that land. A professional who understands the program as well as the party.</p><a className="rh-link" href="/corporate-events">Explore corporate events <ArrowUpRight aria-hidden="true" /></a></div><figure><Image src={showCredentialAssets ? '/media/dj-ys-event-01.webp' : '/media/dj-ys-event-02.webp'} alt={showCredentialAssets ? 'DJ YS selecting music at a professional event booth' : 'DJ equipment overlooking guests at an event'} fill unoptimized sizes="(max-width: 760px) 100vw, 55vw" /></figure></section>
  <section className="rh-wedding-feature" aria-labelledby="wedding-feature-title">
   <figure><Image unoptimized src="/media/weddings/website-select-first-dance-poster.webp" alt="A couple shares a first dance while wedding guests applaud" fill sizes="(max-width: 760px) 100vw, 55vw" /><figcaption>First dance · selected wedding footage</figcaption></figure>
   <div><p className="rh-kicker">Weddings · Make It Happen Entertainment</p><h2 id="wedding-feature-title">Your people.<br /><em>Your soundtrack.</em></h2><p>The important cues are planned. The dance floor is read live. The result should feel unmistakably like your night.</p><a className="rh-link" href="/weddings">Enter the wedding experience <ArrowUpRight aria-hidden="true" /></a></div>
  </section>
  <section className="rh-notes" aria-labelledby="notes-title"><header><p className="rh-kicker">FIELD NOTES / FROM THE SOURCE</p><h2 id="notes-title">Behind<br /><em>the moments.</em></h2></header><div>{sourceNotes.filter((_, index) => showCredentialAssets || index >= 2).map(note=><a href={note.href} key={note.href} target="_blank" rel="noopener noreferrer"><small>{note.source}</small><h3>{note.title}</h3><p>{!showCredentialAssets && note.source === 'MicDrop Entertainment' ? 'A booking profile covering live, corporate, and private-event work.' : note.body}</p><ArrowUpRight aria-hidden="true" /></a>)}</div><nav aria-label="Official DJ YS social channels">{officialSocials.map(social=><a href={social.href} key={social.label} target="_blank" rel="noopener noreferrer">{social.label}<ArrowUpRight aria-hidden="true" /></a>)}</nav></section>
  <section className="rh-process ys5-process" aria-labelledby="process-title"><p className="rh-kicker">From first message to last track</p><h2 id="process-title">The next room<br /><em>could be yours.</em></h2><p className="rh-process-detail">Send your date and event details. Jordan reviews the fit, talks through your plans, and prepares a proposal. Your date is confirmed only after the booking arrangements are agreed.</p><a className="rh-link" href="#availability">Check your date <ArrowUpRight aria-hidden="true" /></a></section>
  <AvailabilityForm showCredentialAssets={showCredentialAssets} />
 </div>;
}
