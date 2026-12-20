'use client';

import { useEffect, useRef } from 'react';

function shouldHoldStill() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  // Phones keep the poster still: the ambient film is 1.3 MB and costs more than it adds on mobile.
  const smallScreen = window.matchMedia('(max-width: 767px)').matches;
  return reduced || saveData || smallScreen || document.hidden;
}

/** Soft ambient film plate for the wedding hero. Reduced motion / Save-Data stay on the poster still. */
export function WeddingHeroAtmosphere({
  src,
  poster,
}: {
  src: string;
  poster: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    const video = videoRef.current;
    if (!root || !video) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const sync = () => {
      if (!visibleRef.current || shouldHoldStill()) {
        video.pause();
        return;
      }
      void video.play().catch(() => {
        /* Autoplay can be blocked; poster still carries the plane. */
      });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = Boolean(entry?.isIntersecting);
        sync();
      },
      { threshold: 0.2 },
    );
    observer.observe(root);

    sync();
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [src]);

  return (
    <div ref={rootRef} className="nl-wedding-hero-atmosphere-media">
      {/* eslint-disable-next-line @next/next/no-img-element -- atmosphere poster is decorative under film */}
      <img className="nl-wedding-hero-atmosphere-still" src={poster} alt="" />
      <video
        ref={videoRef}
        className="nl-wedding-hero-atmosphere-film"
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
      />
    </div>
  );
}
