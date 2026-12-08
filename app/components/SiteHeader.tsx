'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { bookingHref, roomForPath } from '@/lib/flagship-routing';

const routes = [
  ['/weddings', 'Weddings', true], ['/corporate-events', 'Corporate', true],
  ['/sports', 'Sports', true], ['/live', 'Artists & Live', undefined],
  ['/music', 'Music', true], ['/about', 'About', undefined],
] as const;

export function SiteHeader({ surface }: { surface?: 'paper' } = {}) {
  const pathname = usePathname() ?? '';
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const active = (path: string) => pathname === path || (path === '/live' && pathname === '/live-music') || (path === '/weddings' && pathname.startsWith('/weddings/')) ? 'page' as const : undefined;
  useEffect(() => {
    const node = dialog.current;
    if (!open || !node) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    const viewport = window.matchMedia('(min-width:1024px)');
    const onResize = () => { if (viewport.matches) setOpen(false); };
    if (viewport.matches) { onResize(); return; }
    node.showModal();
    root.style.overflow = 'hidden';
    closeButton.current?.focus();
    viewport.addEventListener('change', onResize);
    return () => {
      viewport.removeEventListener('change', onResize);
      root.style.overflow = previous;
      if (node.open) node.close();
      if (trigger.current?.getClientRects().length) trigger.current.focus({ preventScroll: true });
    };
  }, [open, pathname]);
  const links = (mobile: boolean) => routes.map(([href, label, prefetch]) =>
    <Link key={href} href={href} prefetch={prefetch} aria-current={active(href)} onClick={mobile ? () => setOpen(false) : undefined}>{label}</Link>);
  const href = bookingHref(roomForPath(pathname));
  return <header className="nm-header site-header" data-surface={surface}>
    <Link className="nm-wordmark st-wordmark" href="/" aria-label="Make It Happen Entertainment and DJ YS home"><Image src="/media/owner-selects/ys-gold-96.png" alt="" width={96} height={134} unoptimized/><span>DJ YS</span></Link>
    <nav className="flagship-desktop-nav" aria-label="Primary">{links(false)}</nav>
    <Link className="nm-header-cta flagship-header-booking" href={href} prefetch aria-current={active('/booking')}>Check your date <svg className="flagship-cta-arrow" aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3.5 12.5l9-9m-6 0h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></Link>
    <button type="button" ref={trigger} className="flagship-menu-toggle" onClick={() => setOpen(true)} aria-label="Open primary navigation" aria-haspopup="dialog" aria-expanded={open} aria-controls="flagship-menu"><Menu aria-hidden="true" strokeWidth={1.5}/></button>
    <dialog ref={dialog} className="flagship-menu" id="flagship-menu" aria-label="Primary navigation" onCancel={e => { e.preventDefault(); setOpen(false); }} onClick={e => { if (e.target === e.currentTarget) { const box = e.currentTarget.getBoundingClientRect(); if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) setOpen(false); } }} onKeyDown={e => {
      if (e.key !== 'Tab') return;
      const items = e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]');
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    }}>
      <div className="flagship-menu-top"><span>DJ YS</span><button ref={closeButton} type="button" aria-label="Close primary navigation" onClick={() => setOpen(false)}><X aria-hidden="true" strokeWidth={1.5}/></button></div>
      <nav aria-label="Artists, services and information">{links(true)}</nav>
      <Link className="flagship-menu-booking" href={href} onClick={() => setOpen(false)}>Check your date <svg className="flagship-cta-arrow" aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3.5 12.5l9-9m-6 0h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></Link>
    </dialog>
  </header>;
}
