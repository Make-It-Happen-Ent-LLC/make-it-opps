'use client';
import { useEffect } from 'react';

export function EventStoryMotion() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('.es [data-reveal]'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-in')); return; }
    document.documentElement.classList.add('es-motion');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
    return () => { io.disconnect(); document.documentElement.classList.remove('es-motion'); };
  }, []);
  return null;
}
