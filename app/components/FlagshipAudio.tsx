'use client';

import dynamic from 'next/dynamic';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Pause, Play } from 'lucide-react';
import type { AudioRoom, RoomClip } from '../../lib/flagship-audio';
import { createAudioEngine, initialAudio } from './flagship-audio-engine';

const GlobalAudioDock=dynamic(()=>import('./FlagshipAudioDock'),{ssr:false});
type Engine=ReturnType<typeof createAudioEngine>;
const Audio=createContext<{ engine:Engine; clips:RoomClip[] }|null>(null);
const isPreview=(clip:RoomClip)=>clip.kind!=='mix';
const duration=(clip:RoomClip)=>Math.floor(clip.seconds/60)+':'+String(clip.seconds%60).padStart(2,'0');

export function FlagshipAudioProvider({ children, clips }: { children:React.ReactNode; clips:RoomClip[] }) {
  const [engine]=useState(createAudioEngine);
  const [dockReady,setDockReady]=useState(false);
  const value=useMemo(()=>({engine,clips}),[engine,clips]);
  useEffect(()=>{
    if(!clips.length)return;
    engine.restoreVolume();
    return engine.subscribe(()=>{if(engine.read().pendingSrc||engine.read().clip)setDockReady(true);});
  },[engine,clips.length]);
  useEffect(()=>()=>engine.dispose(),[engine]);
  return <Audio.Provider value={value}>{children}{dockReady&&<GlobalAudioDock engine={engine} clips={clips}/>}</Audio.Provider>;
}

export function HearTheRoom({ room }: { room?:AudioRoom }) {
  const audio=useContext(Audio);
  const clip=audio?.clips.find(item=>isPreview(item)&&item.room===room);
  return audio&&clip?<RoomButton clip={clip} engine={audio.engine}/>:null;
}

export function FlagshipArchivePlayer() {
  const audio=useContext(Audio);
  if(!audio?.clips.length)return null;
  return <section className="flagship-music-clips" aria-label="DJ YS audio archive">
    {audio.clips.map(clip=><RoomButton key={clip.src} clip={clip} engine={audio.engine} archive/>)}
  </section>;
}

function RoomButton({ clip, engine, archive=false }: { clip:RoomClip; engine:Engine; archive?:boolean }) {
  const state=useSyncExternalStore(engine.subscribe,engine.read,()=>initialAudio);
  const canvas=useRef<HTMLCanvasElement>(null);
  const progress=useRef<HTMLSpanElement>(null);
  const selected=state.clip?.src===clip.src;
  const active=state.playing&&selected;
  const loading=state.pendingSrc===clip.src;
  useEffect(()=>{
    const node=canvas.current;
    const fill=progress.current;
    if(!fill)return;
    const draw=node?.getContext('2d');
    const signal=engine.analyser();
    const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
    const values=signal&&new Uint8Array(signal.frequencyBinCount);
    let frame=0;
    const render=()=>{
      fill.style.transform='scaleX('+Math.min(1,Math.max(0,(selected?engine.clock():0)/(state.duration||clip.seconds)))+')';
      if(node&&draw&&signal&&values&&active&&!preference.matches){
        signal.getByteFrequencyData(values);
        draw.clearRect(0,0,node.width,node.height);
        draw.fillStyle='#f4f1ea';
        for(let i=0;i<24;i++){
          const bar=Math.max(2,values[i*3]/255*node.height);
          draw.fillRect(i*4,(node.height-bar)/2,2,bar);
        }
      }
      if(active)frame=requestAnimationFrame(render);
    };
    render();
    return()=>{cancelAnimationFrame(frame);if(node&&draw)draw.clearRect(0,0,node.width,node.height);};
  },[active,selected,engine,state.duration,state.offset,clip.seconds]);
  const label=active?'Pause ':loading?'Cancel ':'Hear ';
  return <div className="flagship-hear-wrap">
    <button type="button" className="flagship-hear" aria-label={label+clip.title} aria-pressed={active} onClick={()=>{
      if(active)engine.pause();else if(loading)engine.cancelPending();else void engine.play(clip,selected?state.offset:0);
    }}>{active?<Pause strokeWidth={1.5} aria-hidden/>:<Play strokeWidth={1.5} aria-hidden/>}<span><strong>{clip.title}</strong><small>{loading?'Loading audio':archive&&clip.kind==='mix'?'Full mix':'Hear the room'}</small></span><canvas ref={canvas} width={96} height={20} aria-hidden="true"/><small>{duration(clip)}</small><span className="flagship-hear-progress" ref={progress} aria-hidden="true"/></button>
    {state.error&&!state.clip&&<p role="status">{state.error}</p>}
  </div>;
}

export function useRoomAudioSwitch() {
  const audio=useContext(Audio);
  return useCallback((room:AudioRoom)=>{
    if(!audio)return;
    const { engine, clips }=audio;
    const current=engine.read();
    if(!current.playing||current.clip?.kind==='mix')return;
    const next=clips.find(item=>isPreview(item)&&item.room===room);
    if(!next||next.src===current.clip?.src){if(current.busy)engine.cancelPending();return;}
    if(next.src!==current.pendingSrc)void engine.play(next);
  },[audio]);
}
