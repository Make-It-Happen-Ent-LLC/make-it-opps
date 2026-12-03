'use client';
import { useId, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { bookingKindLabels, type BookingKind } from '@/lib/booking-decision';

export function BookingDecisionAssist({onSelect}: {onSelect: (label:string)=>void}) {
  const prefix=useId();
  const [audience,setAudience]=useState('unsure');
  const [format,setFormat]=useState('unsure');
  const [busy,setBusy]=useState(false);
  const [result,setResult]=useState<BookingKind|null|undefined>(undefined);
  async function suggest() {
    if(busy||audience==='unsure'||format==='unsure') return;
    setBusy(true); setResult(undefined);
    try {
      const r=await fetch('/api/booking-decision',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({audience,format}),signal:AbortSignal.timeout(3500)});
      const data:unknown=r.ok?await r.json():null;
      const value=data&&typeof data==='object'&&'kind' in data?data.kind:null;
      setResult(typeof value==='string'&&Object.hasOwn(bookingKindLabels,value)?value as BookingKind:null);
    } catch { setResult(null); }
    finally { setBusy(false); }
  }
  return <details className="djys-booking-routing">
    <summary>Not sure which option fits?</summary>
    <div className="djys-booking-routing-fields">
      <label htmlFor={prefix+'-audience'}>Who is it for?</label>
      <select id={prefix+'-audience'} value={audience} disabled={busy} onChange={e=>{setAudience(e.target.value);setResult(undefined);}}>
        <option value="unsure">Choose one</option><option value="couple">A couple</option><option value="team">A company or team</option><option value="nonprofit">A nonprofit</option><option value="fans">An audience or fans</option><option value="sports-team">A team or arena</option><option value="promoter">A club or promoter</option><option value="friends">Friends or family</option>
      </select>
      <label htmlFor={prefix+'-format'}>What is the format?</label>
      <select id={prefix+'-format'} value={format} disabled={busy} onChange={e=>{setFormat(e.target.value);setResult(undefined);}}>
        <option value="unsure">Choose one</option><option value="ceremony">Ceremony</option><option value="celebration">Celebration</option><option value="program">Program or gala</option><option value="live-show">Live show or DJ set</option><option value="game-show">Corporate game show</option><option value="in-arena">In-arena entertainment</option><option value="reception">Wedding reception</option>
      </select>
      <Button type="button" pendingAnnouncement="Checking event type" disabled={busy||audience==='unsure'||format==='unsure'} onClick={suggest}>{busy?'Checking…':'Suggest an event type'}</Button>
    </div>
    <div aria-live="polite">
      {result===null?<p>Pick the closest event type above, or choose Other.</p>:result?<button type="button" onClick={()=>onSelect(bookingKindLabels[result])}>Use {bookingKindLabels[result]}</button>:null}
    </div>
  </details>;
}
