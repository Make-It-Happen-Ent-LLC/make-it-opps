'use client';

import { Pause, Play, SkipForward, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { RoomClip } from '../../lib/flagship-audio';
import { type createAudioEngine, initialAudio } from './flagship-audio-engine';

export const formatAudioTime=(value:number)=>{
  const seconds=Math.max(0,Math.floor(value)||0);
  return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
};

export default function GlobalAudioDock({ engine, clips }: { engine: ReturnType<typeof createAudioEngine>; clips: RoomClip[] }) {
  const state=useSyncExternalStore(engine.subscribe,engine.read,()=>initialAudio);
  const [elapsed,setElapsed]=useState(0);
  const [drag,setDrag]=useState<number|null>(null);
  const pointer=useRef(false);
  useEffect(()=>{
    if(!state.playing)return;
    const tick=()=>setElapsed(engine.clock());
    const id=window.setInterval(tick,125);
    tick();
    return()=>window.clearInterval(id);
  },[engine,state.playing,state.clip?.src]);
  const clip=state.clip;
  if(!clip)return null;
  const index=clips.findIndex(x=>x.src===clip.src);
  const next=clips[(index+1)%clips.length];
  const position=Math.min(state.duration,drag??(state.playing?elapsed:state.offset));
  return <aside className="flagship-audio-dock" role="region" aria-label="DJ YS Mix Player">
    <div className="flagship-audio-dock-controls">
      <button aria-label={state.playing||state.busy?'Pause audio':'Play audio'} type="button" onClick={()=>{if(state.playing||state.busy)engine.pause();else void engine.play(clip,state.offset);}}>{state.playing||state.busy?<Pause strokeWidth={1.5} aria-hidden/>:<Play strokeWidth={1.5} aria-hidden/>}</button>
      <div className="flagship-audio-dock-track"><strong>{clip.title}</strong><span>{formatAudioTime(position)} / {formatAudioTime(state.duration)}</span></div>
      {clips.length>1&&next&&<button type="button" aria-label={'Skip to '+next.title} onClick={()=>void engine.play(next)}><SkipForward strokeWidth={1.5} aria-hidden/></button>}
      <button type="button" aria-label={state.muted?'Unmute':'Mute'} onClick={()=>engine.setVolume(state.volume,!state.muted)}>{state.muted?<VolumeX strokeWidth={1.5} aria-hidden/>:<Volume2 strokeWidth={1.5} aria-hidden/>}</button>
      <button type="button" aria-label="Dismiss player" onClick={()=>engine.pause(true)}><X strokeWidth={1.5} aria-hidden/></button>
    </div>
    <input aria-label="Seek in mix" aria-valuetext={formatAudioTime(position)+' of '+formatAudioTime(state.duration)} type="range" min={0} max={state.duration || 1} step={.1} value={position}
      onPointerDown={()=>{pointer.current=true;setDrag(position);}} onPointerUp={e=>{pointer.current=false;setDrag(null);engine.seek(e.currentTarget.valueAsNumber);}}
      onPointerCancel={()=>{pointer.current=false;setDrag(null);}} onBlur={()=>{pointer.current=false;setDrag(null);}}
      onChange={e=>{const value=e.currentTarget.valueAsNumber;if(pointer.current)setDrag(value);else engine.seek(value);}}/>
    {state.error&&<p role="status">{state.error}</p>}
  </aside>;
}
