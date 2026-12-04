import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { OfficialVideoSelections } from './OfficialVideoSelections';
import { MediaArchive } from './MediaArchive';
import styles from './ArtistNightlifeExperience.module.css';

const artist = {
  label: '01 / Artist bookings',
  title: 'Made for the stage.',
  intro: 'DJ and live emcee for artist sets, festivals and special appearances. Jordan Townsend builds around the artist, the crowd and the moment the lights go up.',
  feature: '/media/field-notes/soundset-stage.webp',
  featureAlt: 'DJ YS on an outdoor festival stage with a crowd beyond the decks',
  story: '/media/field-notes/first-avenue-clean.webp',
  storyAlt: 'DJ YS on the microphone under yellow and blue stage lighting',
  credit: 'First Avenue / on the microphone',
  book: 'Talk through your set',
  event: 'live',
  otherHref: '/live',
  otherLabel: 'Go to Nightlife',
};
const nightlife = {
  label: '02 / Nightlife bookings',
  title: 'Read the dance floor.',
  intro: 'Open-format DJ sets for clubs, late-night rooms and special events. The next track is chosen for the people in front of the booth, not the people on a playlist.',
  feature: '/media/archive/poster-01.webp',
  featureAlt: 'DJ YS and a live nightclub crowd seen from the booth',
  story: '/media/selected/live-palace-opening-set-poster.jpg',
  storyAlt: 'DJ YS in front of his decks during a live opening set',
  credit: 'The Palace / opening set',
  book: 'Talk through your night',
  event: 'nightlife',
  otherHref: '/live-music',
  otherLabel: 'Go to Artist bookings',
};

export function ArtistNightlifeExperience({ routeKey }: { routeKey: 'live-music' | 'live' | 'music' }) {
  const isArtist = routeKey === 'live-music';
  const isArchive = routeKey === 'music';
  const scene = isArtist || isArchive ? artist : nightlife;
  const bookingHref = '/booking?event=' + scene.event;
  return <main id="main" className={styles.page} data-artist-chapter={routeKey}>
    <section className={styles.hero} aria-labelledby="artist-chapter-title">
      <div className={styles.feature}><Image src={scene.feature} alt={scene.featureAlt} fill priority unoptimized sizes="(min-width: 900px) 61vw, 100vw" /></div>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>{isArchive ? '03 / The listening room' : scene.label}</p>
        <h1 id="artist-chapter-title">{isArchive ? 'On the record.' : scene.title}</h1>
        <p>{isArchive ? 'Watch DJ YS live and play selected mixes. Then find the right booking for your stage or room.' : scene.intro}</p>
        <div className={styles.actions}>
          <Link href={isArchive ? '/live-music' : bookingHref}>{isArchive ? 'Explore artist bookings' : scene.book}<ArrowUpRight aria-hidden="true" /></Link>
          <Link href={isArchive ? '/live' : scene.otherHref}>{isArchive ? 'Explore nightlife' : scene.otherLabel}<ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </div>
      <div className={styles.folio} aria-hidden="true"><span>DJ YS / MINNEAPOLIS</span><span>{isArchive ? '03' : isArtist ? '01' : '02'}</span></div>
    </section>
    {isArchive ? <><OfficialVideoSelections kind="mix"/><MediaArchive/></> : <>
      <section className={styles.story} aria-labelledby="artist-field-notes">
        <div className={styles.storyCopy}>
          <p className={styles.eyebrow}>{isArtist ? 'Set notes / artists + festivals' : 'Set notes / clubs + late nights'}</p>
          <h2 id="artist-field-notes">{isArtist ? 'The set starts before the first cue.' : 'A room is not a playlist.'}</h2>
          <p>{isArtist ? 'Opening sets, artist support and live hosting each ask for something different. Tell Jordan who’s on the bill, what the run of show looks like and where you want the energy to land.' : 'Tell Jordan what your crowd comes for, where he sits in the lineup and how long the set runs. He’ll plan around the room, then read it live.'}</p>
          {isArtist && <aside className={styles.credit} aria-label="Current collaboration"><span>Current collaboration</span><strong>1B Different</strong><p>Jordan Townsend is the lead DJ for 1B Different.</p></aside>}
        </div>
        <figure className={styles.frame}>
          <div>{isArtist ? <Image src={scene.story} alt={scene.storyAlt} fill unoptimized sizes="(min-width: 900px) 48vw, 100vw" /> : <video controls playsInline preload="none" poster={scene.story} aria-label="DJ YS at The Palace opening set"><source src="/media/selected/live-palace-opening-set.mp4" type="video/mp4" /></video>}</div>
          <figcaption>{scene.credit}</figcaption>
        </figure>
      </section>
      <section className={styles.outro} aria-label="More from DJ YS">
        <Link href="/music">Watch and listen<ArrowUpRight aria-hidden="true" /></Link>
        <Link href={bookingHref}>{scene.book}<ArrowUpRight aria-hidden="true" /></Link>
      </section>
    </>}
  </main>;
}
