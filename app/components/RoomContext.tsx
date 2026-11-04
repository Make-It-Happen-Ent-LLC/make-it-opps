'use client';
import { useEffect } from 'react';
export function RoomContext(){useEffect(()=>{try{const path=location.pathname;const route=path.startsWith('/weddings')?'wedding':path.startsWith('/corporate-events')?'corporate':path.startsWith('/sports')?'arena':path.startsWith('/live')?'live':'';const room=route||sessionStorage.getItem('djys-room')||'';if(['arena','wedding','corporate','live','private'].includes(room)){sessionStorage.setItem('djys-room',room);document.documentElement.dataset.room=room}}catch{/* Storage is optional. */}},[]);return null}
