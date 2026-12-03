import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {heroScenes,heroBookingHref} from '../lib/djys-hero-scenes.ts';
test('the original Arena opening is neutral until a visitor explicitly picks one of four scenes',()=>{
 assert.deepEqual(heroScenes.map(x=>x.id),['arena','wedding','corporate','nightlife']);
 assert.equal(heroScenes[0].poster,'/media/arena-hero-poster.jpg');
 assert.equal(heroBookingHref(null),'/booking');
 assert.equal(heroBookingHref('nightlife'),'/booking?event=nightlife');
 for(const s of heroScenes) assert(fs.existsSync('public'+s.poster));
});
test('selector buttons are manually activated without changing route or storing an implicit category',()=>{
 const s=fs.readFileSync('app/components/HeroScenePicker.tsx','utf8');
 assert.match(s,/@ui-sdk\/react\/button/);assert.match(s,/aria-pressed/);
 assert.doesNotMatch(s,/onFocus|onPointerEnter|sessionStorage|setInterval|router\.push/);
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 assert.match(home,/heroVideo\.current\?\.pause\(\)/);
 assert.match(home,/scene\.id==="arena"&&<video/);
});
