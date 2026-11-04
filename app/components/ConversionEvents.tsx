'use client';
import { useEffect } from 'react';
const publicPath = (path: string) => !/^\/(admin|portal|proposal|api|signin-with-chatgpt|signout-with-chatgpt|callback)(\/|$)/.test(path);
export function trackConversion(name: 'page_view'|'booking_started'|'booking_completed') {
  if (!publicPath(location.pathname)) return;
  let room='';try{room=sessionStorage.getItem('djys-room')||''}catch{/* Optional storage. */}
  void fetch('/api/analytics', {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,path:location.pathname,room}),keepalive:true}).catch(()=>{});
}
export function ConversionEvents() {useEffect(()=>{if(publicPath(location.pathname))trackConversion('page_view')},[]);return null}
