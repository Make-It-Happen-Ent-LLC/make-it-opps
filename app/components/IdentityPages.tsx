import Link from 'next/link';
import Image from 'next/image';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { EveLauncher } from './eve/EveLauncher';
import { djYsPages } from '@/lib/djys-pages';
import { metadataForPage, publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
import styles from './IdentityPages.module.css';

type IdentityKey = 'about' | 'make-it-happen';
const artist = djYsPages.about;
const company = djYsPages['make-it-happen'];

export const identityMetadata = (key: IdentityKey) => metadataForPage(key, djYsPages[key]);

function Arrow({ down = false }: { down?: boolean }) {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d={down ? 'M10 3v13m-5-5 5 5 5-5' : 'M4 15 16 4M6 4h10v10'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
}

function GoldAction({ href, text }: { href: string; text: string }) {
  return <Link className={styles.gold} href={href}>{text}<span><Arrow /></span></Link>;
}

function Chapter({ number, children, id }: { number: string; children: React.ReactNode; id?: string }) {
  return <p id={id} className={styles.chapter}><span>{number}</span>{children}</p>;
}

export function AboutJordan() {
  return <main id="main" className={`${styles.identity} ${styles.artist}`}>
    <section className={styles.artistOpening} aria-labelledby="about-title">
      <div className={styles.artistPortrait}>
        <Image src="/media/studio-mic-hero.webp" alt="Jordan Townsend, DJ YS, at a studio microphone" fill sizes="(max-width: 760px) 100vw, 68vw" priority unoptimized />
      </div>
      <div className={styles.artistTitle}>
        <p className={styles.kicker}>DJ YS <span> / </span> Twin Cities</p>
        <h1 id="about-title">Jordan <em>Townsend.</em></h1>
        <p>DJ and emcee. Formerly DJ YoungStar.</p>
        <div className={styles.actions}><GoldAction href={artist.ctaHref} text={artist.cta} /><Link href="#artist-story">Meet Jordan <Arrow down /></Link></div>
      </div>
      <p className={styles.artistCaption}>DJ YS <span> / </span> In the studio</p>
    </section>

    <section id="artist-story" className={styles.artistStory} aria-labelledby="artist-story-title">
      <div className={styles.artistCopy}>
        <Chapter number="01">The artist</Chapter>
        <h2 id="artist-story-title">Listen before <em>you play.</em></h2>
        <p>{artist.intro}</p>
        <p>{artist.sections[0].body}</p>
        <Link className={styles.lineLink} href="/#career">See career highlights <Arrow /></Link>
      </div>
      <figure className={styles.artistProof}>
        <Image src="/media/field-notes/first-avenue-clean.webp" alt="DJ YS on the microphone at First Avenue under blue and yellow lighting" fill sizes="(max-width: 760px) 100vw, 37vw" unoptimized />
        <figcaption>First Avenue <span> / </span> Live performance</figcaption>
      </figure>
    </section>

    <section className={styles.earlyArchive} aria-labelledby="early-archive-title">
      <div className={styles.archiveLead}><Chapter number="02">From the archive</Chapter><h2 id="early-archive-title">Back in <em>2012.</em></h2><p>Two photos from Jordan’s own posts: a rehearsal with Justin Bieber, and a view from the decks during an opening set.</p></div>
      <div className={styles.archiveShots}>
        <figure><div className={styles.rehearsal}><Image src="/media/review/djys/about/2012-rehearsal.jpeg" alt="Archival rehearsal photo shared by DJ YS" width={1442} height={2048} unoptimized /></div><figcaption><time dateTime="2012-10-18">Posted October 18, 2012</time><span>Rehearsal with Justin Bieber</span></figcaption></figure>
        <figure><div className={styles.openingSet}><Image src="/media/review/djys/about/2012-opening.jpg" alt="DJ YS at the decks, seen from behind, facing an outdoor crowd" width={1055} height={1536} unoptimized /></div><figcaption><time dateTime="2012-11-08">Posted November 8, 2012</time><span>Opening set, as described in Jordan’s post</span></figcaption></figure>
      </div>
    </section>

    <section className={styles.artistEnd} aria-labelledby="artist-next-title">
      <Chapter number="03">On stage &amp; behind the decks</Chapter>
      <div><h2 id="artist-next-title">See him <em>at work.</em></h2><Link className={styles.lineLink} href="/press">Career sources &amp; press <Arrow /></Link></div>
      <nav className={styles.pathways} aria-label="See DJ YS at work">
        <Link href="/sports"><span>01</span>Sports &amp; arena<Arrow /></Link>
        <Link href="/live"><span>02</span>Live &amp; nightlife<Arrow /></Link>
        <Link href="/make-it-happen"><span>03</span>Make It Happen Entertainment<Arrow /></Link>
      </nav>
    </section>
  </main>;
}

export function MakeItHappenCompany() {
  return <main id="main" className={`${styles.identity} ${styles.company}`}>
    <section className={styles.companyOpening} aria-labelledby="company-title">
      <div className={styles.companyTitle}>
        <p className={styles.kicker}>The company <span> / </span> Twin Cities</p>
        <h1 id="company-title">Make It Happen <em>Entertainment</em></h1>
        <p>DJ and emcee services for weddings and company events. We plan the music, sound, and handoffs with the people running your event.</p>
        <div className={styles.actions}><GoldAction href={company.ctaHref} text={company.cta} /><Link href="#company-process">How we work <Arrow down /></Link></div>
      </div>
      <figure className={styles.companyImage}>
        <Image src="/media/reference/turntables.jpg" alt="DJ YS’s turntables and laptop set up for an event" fill sizes="(max-width: 760px) 100vw, 46vw" priority unoptimized />
        <figcaption>Make It Happen Entertainment <span> / </span> At the decks</figcaption>
      </figure>
    </section>

    <section id="company-process" className={styles.companyProcess} aria-labelledby="company-process-title">
      <div>
        <Chapter number="01">How we work</Chapter>
        <h2 id="company-process-title">The plan behind <em>the party.</em></h2>
        <p>{company.proof}</p>
      </div>
      <ol>
        {['Tell us what you’re planning', 'Build a timeline together', 'Keep the night moving'].map((title, index) => <li key={title}><span>0{index + 1}</span><div><h3>{title}</h3><p>{company.sections[index].body}</p></div></li>)}
      </ol>
    </section>

    <section className={styles.companyEnd} aria-labelledby="company-next-title">
      <Chapter number="02">Weddings &amp; company events</Chapter>
      <h2 id="company-next-title">What are you <em>planning?</em></h2>
      <nav className={styles.pathways} aria-label="Find an event service">
        <Link href="/weddings"><span>01</span>Weddings<Arrow /></Link>
        <Link href="/corporate-events"><span>02</span>Company events<Arrow /></Link>
        <Link href="/about"><span>03</span>Meet DJ YS<Arrow /></Link>
      </nav>
    </section>
  </main>;
}

export function IdentityRoute({ page }: { page: IdentityKey }) {
  return <div className="public-site" data-public-route={page}>
    <a className="skip-link" href="#main">Skip to content</a>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }} />
    <SiteHeader activePath={`/${page}`} surface={page === 'make-it-happen' ? 'paper' : undefined} />
    {page === 'about' ? <AboutJordan /> : <MakeItHappenCompany />}
    <SiteFooter eventLabel="Events" />
    <EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} />
  </div>;
}

