import test from 'node:test';
import assert from 'node:assert/strict';
import { createAudioEngine } from '../app/components/flagship-audio-engine.ts';
import { configuredClips } from '../lib/flagship-audio.ts';

const [arena, wedding, live, mix] = configuredClips('sports,wedding,live','shuffle-house');
function harness(t) {
  const calls={contexts:0,fetches:[],timers:[],curves:[],audio:[],store:new Map()};
  const makeNode=()=>({connect(){},disconnect(){}});
  class Context {
    state='suspended';
    currentTime=0;
    destination={};
    constructor(){calls.contexts++;calls.context=this;}
    async resume(){this.state='running';}
    async close(){this.state='closed';}
    createGain() {
      return {...makeNode(),gain:{
        value:1, cancelAndHoldAtTime(){},setTargetAtTime(value){this.value=value;},
        setValueCurveAtTime(points, at, seconds){calls.curves.push({points,at,seconds});},
      }};
    }
    createAnalyser(){return {...makeNode(),frequencyBinCount:128};}
    createBufferSource(){
      return {...makeNode(),start(at,offset,length){calls.timers.push({at,offset,length});},stop(at){calls.stopAt=at;}};
    }
    async decodeAudioData(data){ assert.equal(data.byteLength,2);return {duration:15}; }
    createMediaElementSource() { return makeNode(); }
  }
  class Audio {
    currentTime=0;
    duration=1900;
    constructor(){calls.audio.push(this);}
    async play(){this.played=true;this.onloadedmetadata?.();}
    pause(){this.paused=true;}
    removeAttribute(name){delete this[name];}
    load(){}
  }
  const storage={getItem(k){return calls.store.get(k)??null;},setItem(k,v){calls.store.set(k,v);}};
  const previous=new Map();
  for (const [key,value] of Object.entries({AudioContext:Context,Audio,localStorage:storage,fetch:async(src, options)=>{
    calls.fetches.push({src,...options});
    if(calls.redirect)return new Response('bad',{status:404});
    if(calls.pending)await calls.pending;
    return new Response(new Uint8Array([4,2]),{headers:{'content-type':'audio/mpeg'}});
  }})) {
    previous.set(key,Object.getOwnPropertyDescriptor(globalThis,key));
    Object.defineProperty(globalThis,key,{value,writable:true,configurable:true});
  }
  t.after(()=>{for(const [key,descriptor] of previous){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else Reflect.deleteProperty(globalThis,key);}});
  return calls;
}

test('playback is first-interaction only; switches use paired 350ms gain curves',async t=>{
  const calls=harness(t), engine=createAudioEngine();
  assert.equal(engine.read().playing,false);
  assert.equal(calls.contexts,0);
  assert.equal(calls.fetches.length,0);
  await engine.play(arena);
  calls.context.currentTime=2;
  await engine.play(wedding);
  assert.equal(engine.read().clip.src,wedding.src);
  assert.deepEqual(calls.curves.map(c=>c.seconds),[.35,.35]);
  for(let i=0;i<64;i++)assert.ok(Math.abs(calls.curves[0].points[i]**2+calls.curves[1].points[i]**2-1)<1e-6);
  assert.equal(calls.stopAt,2.35);
});
test('paused seek does not autoplay; resume uses cached bytes and chosen offset',async t=>{
  const calls=harness(t), engine=createAudioEngine();
  await engine.play(arena);
  calls.context.currentTime=3;
  engine.pause();
  assert.equal(engine.read().offset,3);
  engine.seek(7);
  assert.equal(engine.read().playing,false);
  assert.equal(calls.timers.length,1);
  await engine.play(arena,engine.read().offset);
  assert.equal(calls.fetches.length,1);
  assert.equal(calls.timers.at(-1).offset,7);
  engine.pause(true);
  assert.equal(engine.read().clip,null);
});
test('pending switch cancellation cannot take over active audio',async t=>{
  const calls=harness(t), engine=createAudioEngine();
  await engine.play(arena);
  let complete;
  calls.pending=new Promise(resolve=>{complete=resolve;});
  const change=engine.play(wedding);
  await Promise.resolve();
  engine.cancelPending();
  complete();
  await change;
  assert.equal(engine.read().clip.src,arena.src);
  assert.equal(engine.read().playing,true);
  assert.equal(engine.read().busy,false);
});
test('failed room switch leaves the current clip playing and permits retry',async t=>{
  const calls=harness(t), engine=createAudioEngine();
  await engine.play(arena);
  calls.redirect=true;
  await engine.play(live);
  assert.equal(engine.read().clip.src,arena.src);
  assert.equal(engine.read().playing,true);
  assert.match(engine.read().error,/couldn’t play/);
  calls.redirect=false;
  await engine.play(live);
  assert.equal(engine.read().clip.src,live.src);
  assert.equal(engine.read().error,'');
});
test('volume and mute survive a new engine instance but playback does not autoplay',async t=>{
  const calls=harness(t), engine=createAudioEngine();
  engine.setVolume(.65,true);
  const next=createAudioEngine();
  next.restoreVolume();
  assert.equal(next.read().volume,.65);
  assert.equal(next.read().muted,true);
  assert.equal(next.read().playing,false);
  assert.equal(calls.contexts,0);
});
test('first-party full mix starts through media streaming, not a whole-file fetch',async t=>{
  const calls=harness(t), engine=createAudioEngine();
  await engine.play(mix,15);
  assert.equal(calls.fetches.length,0);
  assert.equal(calls.audio[0].src,mix.src);
  assert.equal(engine.read().duration,1900);
  assert.equal(engine.clock(),15);
  engine.seek(40);
  assert.equal(engine.clock(),40);
  engine.pause();
  assert.equal(engine.read().offset,40);
  assert.equal(calls.audio[0].paused,true);
});
