import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
const read=(path)=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const art=read('app/components/PublicExperiencePage.tsx');
const studio=read('app/components/StudioExperience.tsx');
const css=read('app/studio.css');
const motion=read('app/components/ScrollVideo.tsx');

test('Behind the cues owns the exact original video, compact source and uncut poster on Sports only',()=>{
  const sports=art.split("const art: RouteArt = routeKey === 'sports' ?")[1].split(": routeKey === 'live-music'")[0];
  assert.match(sports,/kind:'video',framing:'sports-cues',src:'\/media\/arena-hero-original-1080\.mp4',mobileSrc:'\/media\/arena-hero-original-720\.mp4',poster:'\/media\/arena-hero-poster\.jpg'/);
  assert.match(sports,/label:'Behind the cues'/);
  assert.equal([...art.matchAll(/framing:'sports-cues'/g)].length,1);
  assert.equal([...sports.matchAll(/label:/g)].length,3);
});
test('media framing and narrow video source pass only through explicit gallery data',()=>{
  assert.match(studio,/data-framing=\{visual\.framing\}/);
  assert.match(studio,/mobileSrc=\{visual\.mobileSrc\}/);
  assert.match(css,/\.st-route-sports \.st-route-gallery figure\[data-framing="sports-cues"\]>div\{aspect-ratio:16\/9\}/);
  assert.match(css,/\.st-route-sports \.st-route-gallery figure\[data-framing="sports-cues"\] video\{object-fit:contain\}/);
  assert.match(css,/figure\[data-framing="sports-cues"\] \.scroll-video-control\{inset:12px auto auto 12px\}/);
});
test('existing player honors poster, no eager download, compact source, motion and pause',()=>{
  assert.match(motion,/muted loop playsInline preload="none" poster=\{poster\}/);
  assert.match(motion,/src=\{mobileSrc\} type="video\/mp4" media="\(max-width:767px\)"/);
  assert.match(motion,/prefers-reduced-motion: reduce/);
  assert.match(motion,/connection\?\.saveData/);
  assert.match(motion,/!pausedByVisitor\.current&&!staticMode/);
  assert.match(motion,/video\.dataset\.userPlayIntent/);
});
