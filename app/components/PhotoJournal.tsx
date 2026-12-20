/* eslint-disable @next/next/no-html-link-for-pages -- vinext public routes use full-document navigation. */
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

export const rediscoveredPhotos = [
  { src: '/media/field-notes/first-avenue-clean.webp', alt: 'DJ YS on a microphone under blue and yellow stage lighting', label: 'On the microphone' },
  { src: '/media/field-notes/packed-club.webp', alt: 'A packed crowd facing the DJ booth under green club lighting', label: 'The view from the booth' },
  { src: '/media/archive/ys-purple-stage.webp', alt: 'Performers exchanging a high five under purple stage lighting', label: 'Between the records' },
  { src: '/media/archive/ys-private-event.webp', alt: 'DJ YS sharing the controls with a young guest at an event', label: 'Music brings people in' },
  { src: '/media/field-notes/soundset-close-clean.webp', alt: 'DJ YS performing with a microphone in the supplied Soundset archive', label: 'A closer look at the stage' },
  { src: '/media/archive/ys-booth-closeup.webp', alt: 'DJ YS leaning into a live mix beside the decks', label: 'Locked into the mix' },
  { src: '/media/archive/ys-wild-night.webp', alt: 'DJ YS in a Minnesota Wild jersey beneath stage lights', label: 'Game-night energy' },
  { src: '/media/make-it-happen-hero.webp', alt: 'DJ YS at a laptop and mixing console inside an arena', label: 'Before the next cue' },
];

export function PhotoJournal() {
  return <section className="photo-journal" id="photo-journal" aria-labelledby="journal-title">
    <div className="journal-art" role="img" aria-label="Artist composite of DJ YS on the microphone over a crowd scene, based on supplied photographs" />
    <header><h2 id="journal-title">More than<br /><em>one side.</em></h2><div><p>On stage. In the crowd.<br />Behind the decks.</p><a className="rh-link" href="/media">Explore the photographs <ArrowUpRight aria-hidden="true" /></a></div></header>
    <p className="journal-art-note">Artist composite · based on supplied DJ YS photography</p>
    <div className="journal-evidence">{[rediscoveredPhotos[2],rediscoveredPhotos[3]].map(photo=><figure key={photo.src}><Image src={photo.src} alt={photo.alt} width={1800} height={1200} unoptimized sizes="(max-width:760px) 90vw, 45vw" /><figcaption>{photo.label}<span>From the DJ YS archive</span></figcaption></figure>)}</div>
  </section>;
}
