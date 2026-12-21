import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = (p) => fs.readFileSync(p, 'utf8');
test('home puts service and availability ahead of optional media',()=>{
 const home = read('app/components/CinemaHome.tsx');
 assert.match(home, /Every night/);
 assert.ok(home.indexOf('Tell me about yours') < home.indexOf('id="experiences"'));
 assert.ok(home.indexOf('id="experiences"') < home.indexOf('id="quick-inquiry"') || home.includes('anchor="quick-inquiry"'));
 assert.match(home, /href:"\/weddings"/);
 assert.match(home, /href:"\/sports"/);
});
test('wedding is first in the room switcher; corporate and arena remain one action away',()=>{
 const room = read('app/components/RoomPicker.tsx');
 assert.match(room, /useState\('wedding'\)/);
 assert.ok(room.indexOf("name:'Wedding'") < room.indexOf("name:'Arena'"));
 assert.match(room, /href:'\/corporate-events'/);
 assert.match(room, /href:'\/sports'/);
});
test('wedding and corporate keep the real media and booking context',()=>{
 const wedding = read('app/components/WeddingExperience.tsx');
 assert.match(wedding, /Check your wedding date/);
 assert.match(wedding, /initialEventType="Wedding"/);
 assert.match(wedding, /weddings\/owner\/first-dance-brick-1280\.webp/);
 assert.match(wedding, /weddings\/owner\/first-dance-dip-1280\.webp/);
 assert.doesNotMatch(wedding, /wedding-dj-smile-adobe-portrait|generated-wedding|owner-drop-2026-12-07/);
 const pages=read('lib/djys-pages.ts');
 assert.match(pages,/Hit every cue\. Move the room\./);
 assert.match(pages,/\/booking\?event=corporate/);
});

test('reduced-motion hero stand-ins cover live and sports without shared purple wash', () => {
  const css = read('app/public-v2.css');
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{[^}]*\.px-hero-media video/);
  assert.match(css, /\.px-key-live \.px-hero-media\{background:url\('\/media\/field-notes\/packed-club\.webp'\)/);
  assert.match(css, /\.px-key-sports \.px-hero-media\{background:url\('\/media\/arena-hero-poster\.jpg'\)/);
  assert.doesNotMatch(css, /@media\(prefers-reduced-motion:reduce\)\{[^}]*\.px-route-live \.px-hero-media\{/);
});
