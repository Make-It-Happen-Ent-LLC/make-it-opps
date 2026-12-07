import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = (p) => fs.readFileSync(p, 'utf8');
test('home puts service and availability ahead of optional media',()=>{
 const home = read('app/components/MIHReferenceHome.tsx');
 assert.match(home, /I play the room, not the playlist\./);
 assert.ok(home.indexOf('Check your date</Action>') < home.indexOf('aria-label="Arena film controls"'));
 assert.match(home, /role="group" aria-label="Arena film controls"/);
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
