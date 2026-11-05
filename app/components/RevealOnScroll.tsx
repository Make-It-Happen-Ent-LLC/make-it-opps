'use client';
import { useEffect } from 'react';

/** Adds a fade-up on scroll to every [data-reveal] element. No-ops under reduced motion. */
export function RevealOnScroll() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!items.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => { el.classList.add('is-armed'); io.observe(el); });
    return () => io.disconnect();
  }, []);
  return null;
}
