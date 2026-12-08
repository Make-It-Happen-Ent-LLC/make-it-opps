import { equalPower, fadeSeconds, type RoomClip } from '../../lib/flagship-audio.ts';

type Voice = { node: AudioBufferSourceNode; gain: GainNode; start: number; duration: number; offset: number; fadeIn: number };
export type AudioState = { clip: RoomClip | null; playing: boolean; busy: boolean; pendingSrc: string; offset: number; duration: number; volume: number; muted: boolean; error: string };
export const initialAudio: AudioState = {clip:null,playing:false,busy:false,pendingSrc:'',offset:0,duration:0,volume:1,muted:false,error:''};
const maxBytes = 3_000_000;

async function boundedAudioBytes(response: Response, signal: AbortSignal) {
  if (!response.ok || !response.headers.get('content-type')?.toLowerCase().startsWith('audio/') ||
      Number(response.headers.get('content-length')) > maxBytes || !response.body) throw new Error('Audio unavailable');
  const reader=response.body.getReader();
  const parts: Uint8Array[]=[];
  let size=0;
  try {
    while (true) {
      signal.throwIfAborted();
      const { done, value }=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>maxBytes)throw new Error('Audio too large');
      parts.push(value);
    }
  } finally { void reader.cancel().catch(()=>{}); reader.releaseLock(); }
  const bytes=new Uint8Array(size);
  let offset=0;
  for(const part of parts) { bytes.set(part,offset); offset+=part.byteLength; }
  return bytes.buffer;
}

export function createAudioEngine() {
  let state:AudioState=initialAudio;
  let context:AudioContext|undefined, master:GainNode|undefined, analyser:AnalyserNode|undefined;
  let current:Voice|undefined, full:HTMLAudioElement|undefined, fullSource:MediaElementAudioSourceNode|undefined;
  let request:AbortController|undefined, version=0;
  const voices=new Set<Voice>();
  const listeners=new Set<()=>void>();
  const buffers=new Map<string,AudioBuffer>();
  const update=(next:Partial<AudioState>)=>{state={...state,...next};listeners.forEach(fn=>fn());};
  const clock=()=>current&&context ? Math.max(0,Math.min(current.duration,current.offset+context.currentTime-current.start)) :
    full ? Math.max(0,Math.min(state.duration,full.currentTime || state.offset)) : state.offset;

  function stopVoice(voice:Voice) {
    voices.delete(voice);
    voice.node.onended=null;
    try { voice.node.stop(); } catch { /* A voice can already have ended. */ }
    voice.node.disconnect();
    voice.gain.disconnect();
  }
  function stopCurrent() {
    current=undefined;
    for(const voice of voices)stopVoice(voice);
  }
  function stopFull() {
    if(!full)return;
    const media=full;
    full=undefined;
    media.onended=null; media.onerror=null; media.onloadedmetadata=null;
    media.pause(); media.removeAttribute('src'); media.load();
    fullSource?.disconnect(); fullSource=undefined;
  }
  function ensureContext() {
    if (!context || context.state==='closed') {
      context=new AudioContext();
      master=context.createGain();
      master.gain.value=state.muted?0:state.volume;
      analyser=context.createAnalyser();
      analyser.fftSize=256;
      master.connect(analyser);
      analyser.connect(context.destination);
    }
    return context;
  }
  function cancelPending() {
    version++; request?.abort(); request=undefined;
    if (state.busy || state.error) update({busy:false,pendingSrc:'',error:''});
  }
  function pause(dismiss=false) {
    const offset=clock();
    cancelPending();
    stopCurrent();
    stopFull();
    update({playing:false,offset:dismiss?0:offset,clip:dismiss?null:state.clip,duration:dismiss?0:state.duration});
  }
  async function play(clip:RoomClip, requestedOffset=0) {
    const epoch=++version;
    request?.abort();
    const controller=new AbortController();
    request=controller;
    update({busy:true,pendingSrc:clip.src,error:''});
    try {
      const ctx=ensureContext();
      const resumed=ctx.state==='running'?Promise.resolve():ctx.resume();
      if (clip.kind==='mix') {
        // Stream long masters via a media element; avoid downloading/decoding the set in memory.
        stopCurrent(); stopFull();
        const media=new Audio();
        media.preload='none';
        const source=ctx.createMediaElementSource(media);
        source.connect(master!);
        fullSource=source; full=media;
        media.onloadedmetadata=()=>{ if (full===media) {
          const duration=Number.isFinite(media.duration)?media.duration:clip.seconds;
          if(requestedOffset>0)media.currentTime=Math.max(0,Math.min(duration-.01,requestedOffset));
          update({duration});
        }};
        media.onended=()=>{if(full===media){stopFull();update({playing:false,offset:0});}};
        media.onerror=()=>{if(full===media){stopFull();update({playing:false,busy:false,pendingSrc:'',error:'This mix is unavailable. Try again or visit Music.'});}};
        media.src=clip.src;
        update({clip,playing:false,offset:requestedOffset,duration:clip.seconds});
        // Both resume() and play() start during the originating user activation (Safari).
        await Promise.all([resumed,media.play()]);
        if(epoch!==version||full!==media) { media.pause(); return; }
      } else {
        await resumed;
        if(epoch!==version)return;
        let buffer=buffers.get(clip.src);
        if(!buffer) {
          const response=await fetch(clip.src,{signal:controller.signal,redirect:'error'});
          const bytes=await boundedAudioBytes(response,controller.signal);
          buffer=await ctx.decodeAudioData(bytes);
          if(epoch!==version)return;
          buffers.set(clip.src,buffer);
        }
        if(epoch!==version)return;
        const duration=Math.min(clip.seconds,buffer.duration);
        if(duration<.05)throw new Error('Empty audio');
        const offset=Math.max(0,Math.min(duration-.01,requestedOffset));
        const now=ctx.currentTime;
        const outgoing=current;
        const remaining=outgoing?outgoing.duration-clock():0;
        const fade=outgoing?Math.min(fadeSeconds,duration-offset,Math.max(0,remaining)):0;
        const node=ctx.createBufferSource();
        const gain=ctx.createGain();
        node.buffer=buffer;
        node.connect(gain); gain.connect(master!);
        gain.gain.value=fade?0:1;
        if(fade)gain.gain.setValueCurveAtTime(equalPower(true),now,fade);
        const voice:Voice={node,gain,start:now,duration,offset,fadeIn:fade};
        node.onended=()=>{
          voices.delete(voice);
          node.disconnect(); gain.disconnect();
          if(current===voice){current=undefined;update({playing:false,offset:0});}
        };
        node.start(now,offset,duration-offset);
        stopFull();
        for(const prior of voices)if(prior!==outgoing)stopVoice(prior);
        if(outgoing) {
          if(!fade)stopVoice(outgoing);
          else {
            const param=outgoing.gain.gain;
            const inProgress=outgoing.fadeIn?Math.min(1,(now-outgoing.start)/outgoing.fadeIn):1;
            const level=Math.sin(Math.max(0,inProgress)*Math.PI/2);
            if(typeof param.cancelAndHoldAtTime==='function')param.cancelAndHoldAtTime(now);
            else param.cancelScheduledValues(outgoing.start);
            param.setValueCurveAtTime(equalPower(false,level),now,fade);
            outgoing.node.stop(now+fade);
          }
        }
        current=voice;
        voices.add(voice);
        update({clip,offset,duration});
      }
      update({playing:true,busy:false,pendingSrc:''});
    }catch{
      if(epoch===version) {
        if(clip.kind==='mix')stopFull();
        update({playing:!!(current||full),busy:false,pendingSrc:'',error:'This audio couldn’t play. Try again or visit Music.'});
      }
    }finally{if(request===controller)request=undefined;}
  }
  function seek(position:number) {
    if(!state.clip||!Number.isFinite(position))return;
    const offset=Math.min(state.duration,Math.max(0,position));
    if(full){full.currentTime=offset;update({offset});}
    else if(state.playing)void play(state.clip,offset);
    else update({offset});
  }
  function setVolume(volume:number,muted:boolean) {
    if(!Number.isFinite(volume))return;
    volume=Math.min(1,Math.max(0,volume));
    if(master&&context)master.gain.setTargetAtTime(muted?0:volume,context.currentTime,.03);
    update({volume,muted});
    try { localStorage.setItem('djys_audio_volume',JSON.stringify({volume,muted})); } catch { /* Optional storage. */ }
  }
  function restoreVolume() {
    try {
      const value:unknown=JSON.parse(localStorage.getItem('djys_audio_volume')??'null');
      if(value&&typeof value==='object'&&'volume' in value&&typeof value.volume==='number'&&'muted' in value&&typeof value.muted==='boolean')setVolume(value.volume,value.muted);
    }catch { /* Optional storage. */ }
  }
  function dispose() { pause(true); buffers.clear(); if(context)void context.close().catch(()=>{}); context=undefined; analyser=undefined; master=undefined; }
  return {play,pause,seek,clock,cancelPending,dispose,restoreVolume,setVolume,analyser:()=>analyser,
    subscribe:(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn);};},read:()=>state};
}
