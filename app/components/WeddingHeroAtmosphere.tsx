'use client';

import { useEffect, useRef } from 'react';

/** Soft ambient film plate for the wedding hero. Reduced motion stays on the poster still. */
export function WeddingHeroAtmosphere({
  src,
  poster,
}: {
  src: string;
  poster: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (reduced.matches || document.hidden) {
        video.pause();
        return;
      }
      void video.play().catch(() => {
        /* Autoplay can be blocked; poster still carries the plane. */
      });
    };

    sync();
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [src]);

  return (
    <>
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
        preload="metadata"
        aria-hidden="true"
        tabIndex={-1}
      />
    </>
  );
}
