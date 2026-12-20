'use client';

import Image from 'next/image';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type GalleryPhoto = {
  src: string;
  alt: string;
  label: string;
  /** 4/5 portrait, 3/2 landscape, 16/9 stage */
  shape: 'portrait' | 'landscape' | 'stage';
  width: number;
  height: number;
};

/** Curated, owner-supplied stills only — no generated or illustrative wedding imagery. */
export const galleryPhotos: GalleryPhoto[] = [
  { src: '/media/reference/dj-ys-arena.webp', alt: 'DJ YS at the turntables overlooking a packed arena floor', label: 'Arena / the whole building', shape: 'landscape', width: 1600, height: 1067 },
  { src: '/media/field-notes/packed-club.webp', alt: 'A packed nightclub crowd facing the DJ booth under green club lighting', label: 'Nightclub / packed room', shape: 'portrait', width: 1067, height: 1600 },
  { src: '/media/field-notes/first-avenue.webp', alt: 'DJ YS on the microphone at First Avenue under blue and yellow stage lighting', label: 'First Avenue / on the mic', shape: 'stage', width: 1600, height: 900 },
  { src: '/media/dj-ys-wild-on-ice.webp', alt: 'DJ YS in a Minnesota Wild jersey on the ice at game night', label: 'Game night / Wild', shape: 'landscape', width: 1600, height: 1067 },
  { src: '/media/weddings/owner/first-dance-dip-1600.webp', alt: 'A couple dips during their first dance while wedding guests watch', label: 'Wedding / first dance', shape: 'portrait', width: 1280, height: 1600 },
  { src: '/media/field-notes/arena-booth.webp', alt: 'DJ YS beside the decks inside an arena booth', label: 'Arena / behind the decks', shape: 'landscape', width: 1600, height: 1067 },
  { src: '/media/dj-ys-event-01.webp', alt: 'DJ YS preparing music in a professional event booth', label: 'Corporate / prep', shape: 'landscape', width: 1600, height: 1067 },
  { src: '/media/field-notes/soundset-stage.webp', alt: 'DJ YS performing on an outdoor festival stage', label: 'Festival / Soundset stage', shape: 'stage', width: 1600, height: 900 },
  { src: '/media/weddings/owner/dancefloor-disco-1600.webp', alt: 'Guests dancing under disco lights at a wedding reception', label: 'Wedding / the floor', shape: 'portrait', width: 1280, height: 1600 },
  { src: '/media/dj-ys-live-smile.webp', alt: 'DJ YS smiling while performing live', label: 'Live / in the moment', shape: 'landscape', width: 1600, height: 1067 },
  { src: '/media/selected/redbull-vehicle-original.webp', alt: 'DJ YS performing beside a branded Red Bull event vehicle', label: 'Brand event / activation', shape: 'landscape', width: 1600, height: 1067 },
  { src: '/media/archive/ys-private-event.webp', alt: 'DJ YS sharing the controls with a young guest at a private event', label: 'Private / music brings people in', shape: 'landscape', width: 1600, height: 1067 },
];

export function PhotoGallery() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);
  const total = galleryPhotos.length;
  const current = openIndex === null ? null : galleryPhotos[openIndex];

  const close = useCallback(() => { setOpenIndex(null); }, []);

  // Restore focus to the photo that opened the viewer once the dialog has unmounted.
  useEffect(() => {
    if (openIndex === null && wasOpenRef.current) openerRef.current?.focus();
    wasOpenRef.current = openIndex !== null;
  }, [openIndex]);

  const step = useCallback((delta: number) => {
    setOpenIndex(index => index === null ? null : (index + delta + total) % total);
  }, [total]);

  useEffect(() => {
    if (openIndex === null) return;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); return; }
      if (event.key === 'ArrowRight') { event.preventDefault(); step(1); return; }
      if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); return; }
      if (event.key === 'Home') { event.preventDefault(); setOpenIndex(0); return; }
      if (event.key === 'End') { event.preventDefault(); setOpenIndex(total - 1); return; }
      if (event.key !== 'Tab') return;
      const nodes = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button, [href]') ?? []).filter(node => node.getClientRects().length > 0);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [openIndex, close, step, total]);

  return <section className="photo-gallery" id="gallery" aria-labelledby="gallery-title">
    <header>
      <p className="pg-kicker">FROM THE BOOTH</p>
      <h2 id="gallery-title">From the booth</h2>
    </header>
    <ul className="pg-grid">
      {galleryPhotos.map((photo, index) => <li key={photo.src} className={`pg-item pg-${photo.shape}`}>
        <button
          type="button"
          className="pg-open"
          aria-label={`Open photo ${index + 1} of ${total}: ${photo.label}`}
          aria-haspopup="dialog"
          onClick={(event) => { openerRef.current = event.currentTarget; setOpenIndex(index); }}
        >
          <span className="pg-frame">
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" unoptimized sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw" />
          </span>
          <span className="pg-caption"><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{photo.label}</span>
        </button>
      </li>)}
    </ul>
    {current && openIndex !== null && <div className="pg-lightbox" role="dialog" aria-modal="true" aria-label={`Photo ${openIndex + 1} of ${total}: ${current.label}`} ref={dialogRef} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div className="pg-lightbox-panel">
        <div className="pg-lightbox-bar">
          <span className="pg-counter" aria-live="polite">{String(openIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
          <button ref={closeRef} type="button" className="pg-close" onClick={close} aria-label="Close photo viewer"><X aria-hidden="true" /><span>Close</span></button>
        </div>
        <figure>
          <div className="pg-lightbox-frame">
            <Image key={current.src} src={current.src} alt={current.alt} fill unoptimized sizes="(max-width: 1100px) 100vw, 80vw" loading="eager" />
          </div>
          <figcaption>{current.label}</figcaption>
        </figure>
        <div className="pg-lightbox-nav">
          <button type="button" onClick={() => step(-1)} aria-label="Previous photo"><ArrowLeft aria-hidden="true" /><span>Previous</span></button>
          <button type="button" onClick={() => step(1)} aria-label="Next photo"><span>Next</span><ArrowRight aria-hidden="true" /></button>
        </div>
      </div>
    </div>}
  </section>;
}
