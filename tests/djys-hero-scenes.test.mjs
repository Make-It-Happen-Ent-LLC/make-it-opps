import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import {heroScenes,heroEntryForFilm,heroEntryScenes,heroBookingHref,nextHeroScene} from '../lib/djys-hero-scenes.ts';
test('the supplied promo opens a five-scene film sequence with neutral booking until explicit selection',()=>{
 assert.deepEqual(heroScenes.map(x=>x.id),['arena-promo','arena','wedding','corporate','nightlife']);
 assert.equal(heroScenes[0].video,'/media/highlights/djys-arena-promo.mp4');
 assert.equal(heroScenes[1].video,'/media/arena-hero-original-1080.mp4');
 assert.equal(heroScenes[3].video,'/media/highlights/djys-tcl-activation.mp4');
 assert.equal(nextHeroScene('arena-promo'),'arena');
 assert.equal(nextHeroScene('nightlife'),'arena-promo');
 for(const s of heroScenes) assert(fs.existsSync('public'+s.video));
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
 assert.match(home,/onEnded=\{advanceScene\}/);
 assert.match(home,/key=\{scene.id\}/);
});

test('the static hero keeps one booking action and names a sourced event credit',()=>{
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 const opening=home.split('<section id="hero"')[1].split('</section>')[0];
 const header=fs.readFileSync('app/components/SiteHeader.tsx','utf8');
 assert.match(home,/SiteHeader bookingOverride=\{routingEvent \? bookingPath\(routingEvent\) : heroBookingHref\(sceneChoice\)\}/);
 assert.match(header,/className="nm-header-cta" href=\{bookingHref\}/);
 assert.match(header,/Check my date/);
 assert.doesNotMatch(opening,/Check your date|Check my date/);
 assert.match(home,/useState<HeroScene>\('arena'\)/);
 assert.match(opening,/Jordan Townsend.*Minnesota Frost Unity Game DJ/);
 const timeline=fs.readFileSync('app/components/DjysCareerTimeline.tsx','utf8');
 assert.match(timeline,/2026-01-21.*Minnesota Frost Unity Game/);
 assert.match(timeline,/https:\/\/www\.thepwhl\.com\//);
});

test('the five editorial destinations are separate from the five hero scenes',()=>{
 const index=fs.readFileSync('app/components/DjysExperienceIndex.tsx','utf8');
 assert.equal((index.match(/title: '/g)??[]).length,5);
 for(const title of ['Weddings & corporate','Artists & nightlife','Sports & major brands','DJ YS','Make It Happen Entertainment']) assert(index.includes("title: '"+title+"'"));
 for(const href of ['/weddings','/corporate-events','/live-music','/live','/sports','/about','#career','#make-it-happen','/make-it-happen']) assert(index.includes("'"+href+"'"));
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 assert.match(home,/<DjysExperienceIndex \/>/);
 assert.match(home,/id="make-it-happen"/);
 assert.equal(heroScenes.length,5);
});

test('the company journey explains delivery for both weddings and company events',()=>{
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 const company=home.split('id="make-it-happen"')[1]?.split('</section>')[0];
 assert.match(company,/The plan behind the<br\/>party/);
 assert.match(company,/weddings and company events/);
 assert.match(company,/sound and DJ setup/);
 assert.match(company,/Jordan handles the music and microphone cues/);
 assert.doesNotMatch(company,/Enjoy your|full-service/i);
 assert.match(home,/"#experiences"\}.*"Find your fit"/);
});

test('the hero eyebrow follows scene intent without repurposing the default, and private retains its own path',()=>{
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 const sceneSource=fs.readFileSync('lib/djys-hero-scenes.ts','utf8');
 assert.match(home,/heroSceneEyebrow\(sceneChoice \?\? heroEntryForFilm\(scene\.id\)\)/);
 for(const label of ['Twin Cities · DJ & emcee','Twin Cities · Arena DJ','Twin Cities · Wedding DJ','Twin Cities · Corporate DJ','Twin Cities · Nightlife DJ']) assert(sceneSource.includes(label));
 const privateSection=home.split('<section id="rooms"')[1]?.split('</section>')[0];
 assert.match(privateSection,/Private celebrations/);
 assert.match(privateSection,/\/booking\?event=private/);
 assert.doesNotMatch(privateSection,/services\.map|href="\/(?:weddings|corporate-events|sports|live)"/);
 assert.match(home,/href="\/music"/);
});

test('stale video errors cannot disable the next film',()=>{
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 assert.match(home,/video!==heroVideo.current/);
 assert.match(home,/error.name==='AbortError'/);
 assert.match(home,/currentTarget.error/);
});

test('user-selected film loops in place until the user resumes the sequence',()=>{
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 assert.match(home,/function advanceScene\(\) \{\s*if\(effectivePaused\|\|sceneChoice!==null\)return;/);
 assert.match(home,/loop=\{sceneChoice!==null\}/);
 assert.match(home,/onClick=\{\(\)=>setSceneChoice\(null\)\}>Resume sequence/);
});

test('preview voice actions only accept the same public scene and event options', async()=>{
 const { voiceBookingAction, bookingPath } = await import('../lib/voice-booking-actions.ts');
 for (const s of heroEntryScenes) {
  assert.equal(voiceBookingAction.safeParse({type:'choose_scene',scene:s.id}).success,true);
  assert.equal(bookingPath(s.event),heroBookingHref(s.id));
 }
 for (const rejected of [
  {type:'choose_scene',scene:'https://evil.invalid'},
  {type:'choose_scene',scene:'arena-promo'},
  {type:'open_booking',event:'../admin'},
  {type:'open_booking',event:'wedding',url:'/admin'},
  {type:'submit_inquiry',event:'wedding'},
 ]) assert.equal(voiceBookingAction.safeParse(rejected).success,false);
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 assert.match(home,/<HeroScenePicker .*onPick=\{chooseScene\}/);
 assert.match(home,/<VoiceBookingPreview onScene=\{chooseScene\}/);
});

test('the signature edit uses Motion without duplicating or disabling the normal site UI',()=>{
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 const cut=fs.readFileSync('app/components/RoomCutTransition.tsx','utf8');
 const selectors=fs.readFileSync('app/components/HeroScenePicker.tsx','utf8');
 assert.match(cut,/from 'motion\/react'/);
 assert.match(cut,/clipPath/);
 assert.doesNotMatch(cut,/<video|<button/);
 assert.match(home,/cut&&!prefersStatic&&<RoomCutTransition/);
 assert.equal((home.match(/<video key=\{scene.id\}/g)??[]).length,1);
 for (const path of ['/media/selected/arena-jersey-20.jpeg','/media/selected/wedding-ceremony-poster.jpg','/media/selected/ces-audiocu-poster.jpg','/media/field-notes/first-avenue-clean.webp']) {
  assert.ok(selectors.includes(path)); assert.ok(fs.existsSync('public'+path));
 }
});

test('hero routes four audiences while retaining two distinct arena films',()=>{
 assert.deepEqual(heroEntryScenes.map(s=>s.id),['arena','wedding','corporate','nightlife']);
 assert.equal(heroEntryForFilm('arena-promo'),'arena');
 assert.equal(nextHeroScene('arena-promo'),'arena');
 for(const scene of heroEntryScenes) {
  assert.equal(heroBookingHref(scene.id),'/booking?event='+scene.event);
  assert.match(scene.explore,/^\/[a-z-]+$/);
 }
 const picker=fs.readFileSync('app/components/HeroScenePicker.tsx','utf8');
 assert.match(picker,/heroEntryScenes\.map/);
 assert.match(picker,/heroEntryForFilm\(active\)/);
});

test('hero decisions use shared Jev-enabled booking help without removing manual routing',async()=>{
 const home=fs.readFileSync('app/components/MIHReferenceHome.tsx','utf8');
 const assist=fs.readFileSync('app/components/BookingDecisionAssist.tsx','utf8');
 const api=fs.readFileSync('app/api/booking-decision/route.ts','utf8');
 assert.match(home,/<HeroDecisionAssist variant="hero" onRoute=\{chooseRoutingEvent\}/);
 assert.match(home,/routingEvent \? bookingPath\(routingEvent\) : heroBookingHref\(sceneChoice\)/);
 assert.match(assist,/fetch\('\/api\/booking-decision'/);
 assert.match(api,/typesafe-ai\/jev/);
 const {eventHeroScene}=await import('../lib/voice-booking-actions.ts');
 assert.deepEqual(['wedding','corporate','sports','nightlife','private','live','gala'].map(eventHeroScene),
   ['wedding','corporate','arena','nightlife',null,'nightlife','corporate']);
});

test('nightlife and artist intakes are distinct, and planners can start a scoped booking',()=>{
 assert.equal(heroEntryScenes.find(s=>s.id==='nightlife').explore,'/live');
 const pages=fs.readFileSync('lib/djys-pages.ts','utf8');
 assert.match(pages.split('  "live": {')[1].split('  "music": {')[0],/\/booking\?event=nightlife/);
 assert.match(pages.split('  "live-music": {')[1].split('  "sports": {')[0],/\/booking\?event=live/);
 const experience=fs.readFileSync('app/components/PublicExperiencePage.tsx','utf8');
 assert.match(experience,/booking\?event=wedding">Plan a wedding/);
 assert.match(experience,/booking\?event=corporate">Plan a company event/);
});
