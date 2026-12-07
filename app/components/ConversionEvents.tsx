'use client';
import { useEffect } from 'react';
const publicPath = (path: string) => !/^\/(admin|portal|proposal|api|account|eve|sign-in|sign-up|sign-out|login|signin-with-chatgpt|signout-with-chatgpt|callback)(\/|$)/.test(path);
export function trackConversion(name: 'page_view'|'booking_started'|'booking_completed'|'cta_clicked'|'media_played') {
  if (!publicPath(location.pathname)) return;
  let room='';try{room=sessionStorage.getItem('djys-room')||''}catch{/* Optional storage. */}
  void fetch('/api/analytics', {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,path:location.pathname,room}),keepalive:true}).catch(()=>{});
}
export function ConversionEvents() {
  useEffect(()=>{if(publicPath(location.pathname))trackConversion('page_view')},[]);
  useEffect(()=>{
    const pages: Record<string,boolean> = {booking:true,contact:true};
    if(!publicPath(location.pathname))return;
    const click=(event:MouseEvent)=>{
      const link=(event.target as Element)?.closest?.('a[href]');
      if(!link)return;
      const destination=new URL(link.getAttribute('href')!,location.origin);
      if(destination.origin===location.origin&&pages[destination.pathname.slice(1)])trackConversion('cta_clicked');
    };
    const counted=new WeakSet<HTMLMediaElement>();
    const play=(event:Event)=>{
      const media=event.target;
      if(!(media instanceof HTMLMediaElement)||counted.has(media)||(!media.controls&&media.dataset.userPlayIntent!=='true'))return;
      counted.add(media);trackConversion('media_played');
    };
    document.addEventListener('click',click);document.addEventListener('play',play,true);
    return()=>{document.removeEventListener('click',click);document.removeEventListener('play',play,true)};
  },[]);
  return null;
}
