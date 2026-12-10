'use client';
/* eslint-disable @next/next/no-html-link-for-pages -- vinext public routes use full-document navigation for reliability. */

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const roomForPath=(path:string)=>path.startsWith('/weddings')?'wedding':path.startsWith('/corporate-events')?'corporate':path.startsWith('/sports')?'arena':path.startsWith('/live-music')?'artist':path==='/live'||path.startsWith('/live/')?'nightlife':'';
export function SiteHeader({ surface, activePath, currentHref, bookingAnchor }: { surface?: 'paper'; activePath?: string; currentHref?: string; bookingAnchor?: string } = {}) {
  const [open, setOpen] = useState(false);
  const observedPathname = usePathname() ?? '';
  const pathname = activePath ?? observedPathname; 
  const room=roomForPath(pathname);
  const bookingHref=room?`/booking?event=${room==='arena'?'sports':room}`:'/booking';
  const toggleRef = useRef<HTMLButtonElement>(null);
  const current = (path: string) => pathname === path || (path === '/live' && pathname === '/live-music') || (path === '/weddings' && pathname.startsWith('/weddings/')) ? 'page' as const : undefined;
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) { setOpen(false); toggleRef.current?.focus(); }
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    let last=window.scrollY;
    const update=()=>{
      const y=window.scrollY;
      headerRef.current?.classList.toggle('is-scrolled',y>100);
      if(Math.abs(y-last)>6){headerRef.current?.classList.toggle('is-away',y>last && y>180 && !open && !headerRef.current?.contains(document.activeElement));last=y;}
    };
    window.addEventListener('scroll',update,{passive:true});
    update();
    return()=>window.removeEventListener('scroll',update);
  },[pathname,open]);
  return <header ref={headerRef} className="nm-header" data-surface={surface ?? (['/privacy', '/terms', '/accessibility'].includes(pathname) ? 'paper' : undefined)} onFocusCapture={() => headerRef.current?.classList.remove('is-away')}>
    <a className="nm-wordmark nm-mih-wordmark" href="/" aria-label="Make It Happen Entertainment and DJ YS home"><Image src="/media/mih-demo-logo.png" alt="" width={1658} height={1425} unoptimized priority/><span>DJ YS</span></a>
    <button ref={toggleRef} className="nm-menu-button" type="button" aria-expanded={open} aria-controls="nm-nav" onClick={() => setOpen(v => !v)}>{open ? 'Close' : 'Menu'}{open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button>
    <nav id="nm-nav" className={`nm-nav ${open ? 'is-open' : ''}`} aria-label="Primary"><a href="/weddings" aria-current={current('/weddings')} onClick={()=>setOpen(false)}>Weddings</a><a href={pathname === "/corporate-events" && currentHref ? currentHref : "/corporate-events"} aria-current={current('/corporate-events')} onClick={()=>setOpen(false)}>Corporate</a><a href="/sports" aria-current={current('/sports')} onClick={()=>setOpen(false)}>Sports</a><a href="/live" aria-current={current('/live')} onClick={()=>setOpen(false)}>Live</a><a href="/music" aria-current={current('/music')} onClick={()=>setOpen(false)}>Music</a><a href="/about" aria-current={current('/about')} onClick={()=>setOpen(false)}>About</a><a href="/make-it-happen" aria-current={current('/make-it-happen')} onClick={()=>setOpen(false)}>Company</a></nav>
    <a className="nm-header-cta" href={bookingAnchor ?? bookingHref} aria-current={current('/booking')} onClick={()=>setOpen(false)}><span className="nm-cta-label-desktop">{['/corporate-events','/live','/press'].includes(pathname)?'Send an event brief':'Check your date'}</span><span className="nm-cta-label-mobile">{['/corporate-events','/live','/press'].includes(pathname)?'Event brief':'Check date'}</span> <ArrowUpRight aria-hidden="true"/></a>
  </header>;
}
