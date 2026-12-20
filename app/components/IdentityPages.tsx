import Link from 'next/link';
import Image from 'next/image';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { EveLauncher } from './eve/EveLauncher';
import { careerSources, documentedCareer } from '@/lib/djys-about-sources';
import { djYsPages } from '@/lib/djys-pages';
import { metadataForPage, publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
import styles from './IdentityPages.module.css';
import { ShaderField } from './ShaderField';
import { PublicMotion } from './PublicMotion';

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
        <Image src="/media/upgrade/mic-composite.webp" alt="Jordan Townsend, DJ YS, on the microphone in front of a live crowd" fill sizes="(max-width: 760px) 100vw, 68vw" priority unoptimized />
      </div>
      <ShaderField tone="gold" />
      <PublicMotion />
      <div className={styles.artistTitle} data-reveal="">
        <p className={styles.kicker}>DJ YS <span> / </span> Twin Cities</p>
        <h1 id="about-title">Jordan <em>Townsend.</em></h1>
        <p>DJ and emcee. Formerly DJ YoungStar.</p>
        <div className={styles.actions}><GoldAction href={artist.ctaHref} text={artist.cta} /><Link href="#early-archive">Career archive <Arrow down /></Link></div>
      </div>
      <p className={styles.artistCaption}>DJ YS <span> / </span> On the microphone</p>
    </section>

    <section id="early-archive" className={styles.earlyArchive} aria-labelledby="early-archive-title">
      <div className={styles.archiveLead}>
        <Chapter number="01">The early years</Chapter>
        <h2 id="early-archive-title">From the <em>2012 archive.</em></h2>
        <p>Before DJ YS, Jordan performed as DJ YoungStar. In two throwback posts shared in 2012, he recalled a rehearsal with Justin Bieber and an opening set while on tour with him.</p>
        <ul className={styles.claimSources}>
          <li><Link href={careerSources.archives}>Photos from Jordan’s archive</Link></li>
          <li><Link href={careerSources.sportInterview}>Jordan on his early tour work</Link></li>
        </ul>
      </div>
      <div className={styles.archiveShots}>
        <figure><div className={`${styles.rehearsal} ${styles.archiveShot}`}><Image src="/media/review/djys/about/2012-rehearsal.jpeg" alt="DJ YoungStar and Justin Bieber during a rehearsal, as identified in Jordan’s throwback post" width={1442} height={2048} unoptimized /></div><figcaption><time dateTime="2012-10-18">Posted October 18, 2012</time><span>Rehearsal with Justin Bieber, from Jordan’s archive</span></figcaption></figure>
        <figure><div className={`${styles.openingSet} ${styles.archiveShot}`}><Image src="/media/review/djys/about/2012-opening.jpg" alt="DJ YoungStar at the decks looking out onto an outdoor crowd" width={1055} height={1536} unoptimized /></div><figcaption><time dateTime="2012-11-08">Posted November 8, 2012</time><span>Opening set on tour with Justin Bieber, as described in Jordan’s post</span></figcaption></figure>
      </div>
    </section>

    <section className={styles.milestones} aria-labelledby="career-title">
      <header><Chapter number="02">Career notes</Chapter><h2 id="career-title">On the <em>record.</em></h2></header>
      <ol>
        {documentedCareer.map(moment => <li key={moment.date}>
          <time dateTime={moment.date}>{moment.time}</time>
          <div><h3>{moment.title}</h3><p>{moment.copy}</p><ul className={styles.claimSources}>{moment.sources.map(source => <li key={source.href}><Link href={source.href}>{source.label}</Link></li>)}</ul></div>
        </li>)}
      </ol>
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
      <ShaderField tone="paper" />
      <PublicMotion />
      <div className={styles.companyTitle} data-reveal="">
        <p className={styles.kicker}>The company <span> / </span> Twin Cities</p>
        <h1 id="company-title">Make It Happen <em>Entertainment</em></h1>
        <p>The Twin Cities company behind DJ YS’s wedding and corporate work. We plan the music and microphone cues with the people running your event, then Jordan takes it from there.</p>
        <div className={styles.actions}><GoldAction href={company.ctaHref} text={company.cta} /><Link href="#company-process">How we work <Arrow down /></Link></div>
      </div>
      <div className={styles.companyMark}>
        <Image src="/media/mih-demo-logo.png" alt="Original Make It Happen Entertainment logo" width={1658} height={1425} sizes="(max-width: 760px) 86vw, 50vw" priority unoptimized />
      </div>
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
  return <div className={`public-site ${page === "make-it-happen" ? styles.companyFrame : ""}`} data-public-route={page}>
    <a className="skip-link" href="#main">Skip to content</a>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }} />
    <SiteHeader activePath={`/${page}`} surface={page === 'make-it-happen' ? 'paper' : undefined} />
    {page === 'about' ? <AboutJordan /> : <MakeItHappenCompany />}
    <SiteFooter eventLabel="Events" />
    <EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} />
  </div>;
}


