import test from 'node:test';
import assert from 'node:assert/strict';
import { equalPower, fadeSeconds, configuredClips } from '../lib/flagship-audio.ts';
test('gain curves retain approximately constant power', () => {
  const a=equalPower(true), b=equalPower(false);
  assert.equal(fadeSeconds,.35);
  assert.equal(a[0],0);
  assert.equal(b[0],1);
  assert.ok(Math.abs(b.at(-1))<1e-6);
  for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]**2+b[i]**2-1)<1e-6);
});
test('only configured, allowlisted room files can appear in the player', () => {
  assert.deepEqual(configuredClips(undefined),[]);
  assert.deepEqual(configuredClips('sports,constructor,sports,https://example.invalid,wedding').map(x=>x.src),['/media/flagship-audio/sports.mp3','/media/flagship-audio/wedding.mp3']);
});
test('the opt-in full mix is a separate first-party streaming asset, not embedded audio',()=>{
  assert.deepEqual(configuredClips('', 'unknown,shuffle-house,shuffle-house').map(({kind, src})=>[kind,src]),[['mix','/media/flagship-audio/shuffle-house.mp3']]);
});
