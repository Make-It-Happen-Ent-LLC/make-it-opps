'use client';
import './flagship-booking.css';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { blueprintSummary, makeBlueprint, plannerTypes, vibes, bookingDraftKey, bookingDraftWithBlueprint, readBookingDraft, type Blueprint, type Vibe } from '@/lib/flagship-planner';

export function FlagshipPlanner({ home = false, onOpenChange, aiSuggestionsEnabled = false }: { home?: boolean; onOpenChange?: (open: boolean)=>void; aiSuggestionsEnabled?: boolean }) {
  const [event,setEvent]=useState<typeof plannerTypes[number]>('Wedding');
  const [scale,setScale]=useState<'Intimate' | 'Mid-size' | 'Large'>('Mid-size');
  const [selected,setSelected]=useState<Vibe[]>([]);
  const [guests,setGuests]=useState('');
  const [plan,setPlan]=useState<Blueprint|null>(null);
  const [notice,setNotice]=useState('');
  const [suggestions,setSuggestions]=useState('');
  const [generating,setGenerating]=useState(false);
  const [suggestionError,setSuggestionError]=useState('');
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  const dialog=useRef<HTMLDialogElement>(null);
  const opener=useRef<HTMLButtonElement>(null);
  const close=useRef<HTMLButtonElement>(null);
  const [open,setOpen]=useState(false);
  useEffect(()=>{ onOpenChange?.(open); },[open,onOpenChange]);
  useEffect(()=>{
    const node=dialog.current;
    if(!open||!node)return;
    const root=document.documentElement;
    const prior=root.style.overflow;
    node.showModal();
    root.style.overflow='hidden';
    close.current?.focus();
    return()=>{root.style.overflow=prior;if(node.open)node.close();opener.current?.focus({preventScroll:true});};
  },[open]);
  const resetSuggestions=()=>{
    controller.current?.abort();
    controller.current=null;
    setGenerating(false);
    setSuggestions('');
    setSuggestionError('');
  };
  const submit=(e:React.FormEvent<HTMLFormElement>)=>{
    e.preventDefault();
    resetSuggestions();
    const count=Number(guests);
    const next=makeBlueprint({event,scale,guests:Number.isInteger(count)&&count>0&&count<=100000?count:undefined,vibes:selected});
    setPlan(next);
    setNotice('');
  };
  const requestSuggestions=async()=>{
    if(!aiSuggestionsEnabled||!plan||controller.current)return;
    const request=new AbortController();
    controller.current=request;
    setSuggestions('');
    setSuggestionError('');
    setGenerating(true);
    try{
      const response=await fetch('/api/flagship-planner/stream',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(plan),signal:request.signal});
      if(!response.ok||!response.body)throw Error('Unavailable');
      const reader=response.body.pipeThrough(new TextDecoderStream()).getReader();
      let output='';
      try{
        for(;;){
          const {value,done}=await reader.read();
          if(done||request.signal.aborted)break;
          output=(output+value).slice(0,3000);
          setSuggestions(output);
          if(output.length>=3000){await reader.cancel();break;}
        }
      }finally{reader.releaseLock();}
      if(!request.signal.aborted&&!output.trim())throw Error('Empty response');
    }catch{
      if(!request.signal.aborted){setSuggestions('');setSuggestionError('Optional suggestions couldn’t load. Your blueprint is still ready.');}
    }finally{
      if(controller.current===request){controller.current=null;setGenerating(false);}
    }
  };
  const closePlanner=()=>{
    resetSuggestions();
    setOpen(false);
  };
  const attach=()=>{
    if(!plan)return;
    try{sessionStorage.setItem(bookingDraftKey,JSON.stringify(bookingDraftWithBlueprint(readBookingDraft(sessionStorage.getItem(bookingDraftKey)),plan)));}
    catch{setNotice('Draft storage is unavailable. Copy the shareable summary instead.');return false;}
    closePlanner();return true;
  };
  const fill=<form className="flagship-planner-fields" onSubmit={submit}>
    <label>Event type<select value={event} onChange={e=>setEvent(e.target.value as typeof event)}>{plannerTypes.map(value=><option key={value}>{value}</option>)}</select></label>
    <label>Room size<select value={scale} onChange={e=>setScale(e.target.value as typeof scale)}>{['Intimate','Mid-size','Large'].map(value=><option key={value}>{value}</option>)}</select></label>
    <label>Estimated guests (optional)<input value={guests} onChange={e=>setGuests(e.target.value)} type="number" inputMode="numeric" min={1} max={100000}/></label>
    <fieldset><legend>Pick up to four musical directions</legend><div className="flagship-vibes">{vibes.map(vibe=><button key={vibe} type="button" aria-pressed={selected.includes(vibe)} disabled={selected.length>=4&&!selected.includes(vibe)} onClick={()=>setSelected(values=>values.includes(vibe)?values.filter(x=>x!==vibe):[...values,vibe])}>{vibe}</button>)}</div></fieldset>
    <button type="submit" className="flagship-planner-action">Build my sonic blueprint</button>
    {plan&&<div className="flagship-planner-result" aria-live="polite"><h3>Your sonic blueprint</h3><p>A starting point for the conversation, not a confirmed production plan.</p><ol>{plan.phases.map(phase=><li key={phase.name}><strong>{phase.name}</strong><span>{phase.direction}</span></li>)}</ol>{aiSuggestionsEnabled&&<div className="flagship-optional-suggestions"><button type="button" disabled={generating} onClick={()=>void requestSuggestions()}>{generating?'Getting optional suggestions…':'Get optional AI suggestions'}</button><p>Uses your event type, room size, guest count and music choices. No contact details.</p>{suggestionError&&<p role="status">{suggestionError}</p>}{suggestions&&<p className="flagship-suggestions"><strong>Additional AI suggestions</strong><br/>{suggestions}</p>}</div>}<p><Link href="/music">Hear the official house session and performance archive ↗</Link></p>
      <button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(blueprintSummary(plan));setNotice('Summary copied.');}catch{setNotice('Copy is unavailable. Select the summary text instead.');}}}>Copy shareable summary</button>
      {home?<Link href={'/booking?event='+['wedding','corporate','sports','live','private','press'][plannerTypes.indexOf(plan.event)]} onClick={e=>{if(!attach())e.preventDefault();}}>Check Jordan’s availability ↗</Link>:<button type="button" onClick={()=>{if(!attach())return;window.dispatchEvent(new Event('djys-blueprint-updated'));document.getElementById('availability')?.scrollIntoView();setNotice('Blueprint attached to your inquiry draft.');}}>Attach to my inquiry ↗</button>}
    </div>}
    <p role="status">{notice}</p>
  </form>;
  return home?<><button type="button" ref={opener} className="flagship-planner-trigger" aria-haspopup="dialog" aria-expanded={open} aria-controls="flagship-architect-dialog" onClick={()=>setOpen(true)}>Shape your night <svg className="flagship-cta-arrow" aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M3.5 12.5l9-9m-6 0h6v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></button><dialog className="flagship-menu flagship-planner-dialog" id="flagship-architect-dialog" aria-labelledby="architect-title" ref={dialog} aria-modal="true" onKeyDown={e=>{
    if(e.key!=='Tab')return;
    const items=e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select:not([disabled])');
    const first=items[0],last=items[items.length-1];
    if(e.shiftKey && document.activeElement===first){e.preventDefault();last?.focus();}
    if(!e.shiftKey && document.activeElement===last){e.preventDefault();first?.focus();}
  }} onClick={e=>{if(e.target!==e.currentTarget)return;const box=e.currentTarget.getBoundingClientRect();if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom)closePlanner();}} onCancel={e=>{e.preventDefault();closePlanner();}}><div className="flagship-menu-top"><h2 id="architect-title">Shape your night</h2><button ref={close} type="button" aria-label="Close event planner" onClick={closePlanner}>×</button></div>{fill}</dialog></>:<details className="flagship-planner"><summary>Shape your night <span>Optional event planner</span></summary>{fill}</details>;
}
