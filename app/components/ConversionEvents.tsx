'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { track } from '@vercel/analytics';
import { isPublicAnalyticsPath } from '@/lib/analytics-paths';
export type ConversionEventName = 'page_view'|'booking_started'|'booking_completed'|'cta_clicked'|'media_played';
export function trackConversion(name: ConversionEventName) {
  if (!isPublicAnalyticsPath(location.pathname)) return;
  let room='';try{room=sessionStorage.getItem('djys-room')||''}catch{/* Optional storage. */}
  // First-party, cookieless event log (Neon conversion_events) — always on. Best-effort: the endpoint
  // answers 201 on persistence and 202 {ok:false,recorded:false} when storage is unavailable, so
  // telemetry never surfaces a console error on the page.
  void fetch('/api/analytics', {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,path:location.pathname,room}),keepalive:true}).catch(()=>{});
  // Vercel Web Analytics custom event (cookieless, no personal data) — same event names and path only.
  try { track(name, { path: location.pathname, ...(room ? { room } : {}) }); } catch { /* Analytics script not loaded. */ }
}
export function ConversionEvents() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  // App Router keeps the root layout mounted across client navigations, so fire page_view per pathname change too.
  useEffect(()=>{
    if (!pathname || lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (isPublicAnalyticsPath(pathname)) trackConversion('page_view');
  },[pathname]);
  useEffect(()=>{
    const pages: RegExp = /^(booking|contact)$/;
    const click=(event:MouseEvent)=>{
      if(!isPublicAnalyticsPath(location.pathname))return;
      const link=(event.target as Element)?.closest?.('a[href]');
      if(!link)return;
      let destination: URL;
      try { destination = new URL(link.getAttribute('href')!, location.origin); } catch { return; }
      if(destination.origin===location.origin&&pages.test(destination.pathname.slice(1)))trackConversion('cta_clicked');
    };
    const counted=new WeakSet<HTMLMediaElement>();
    const play=(event:Event)=>{
      if(!isPublicAnalyticsPath(location.pathname))return;
      const media=event.target;
      if(!(media instanceof HTMLMediaElement)||counted.has(media)||(!media.controls&&media.dataset.userPlayIntent!=='true'))return;
      counted.add(media);trackConversion('media_played');
    };
    document.addEventListener('click',click);document.addEventListener('play',play,true);
    return()=>{document.removeEventListener('click',click);document.removeEventListener('play',play,true)};
  },[pathname]);
  return null;
}
