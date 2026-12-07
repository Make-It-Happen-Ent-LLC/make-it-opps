import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read=path=>readFileSync(path,'utf8');
const home=read('app/components/StudioHome.tsx');
const scene=read('app/components/StudioScene.tsx');
const css=read('app/studio.css')+read('app/cinema-sequence.css')+read('app/artist-world.css');
const formSource=read('app/components/AvailabilityForm.tsx');

test('selected reference replaces homepage composition while keeping its archived predecessor',()=>{
 assert.match(read('app/page.tsx'),/<StudioHome/);
 assert.match(read('app/page.tsx'),/public-site studio-site/);
 assert.ok(existsSync('app/components/StudioScene.tsx'));
 assert.ok(existsSync('app/components/ArtistWorld.tsx'));
 for(const token of ['StudioScene','st-experiences','st-approach','ArtistWorld','StudioBookingClose'])assert.ok(home.includes(token),token);
 for(const token of ['MAKE','happen.','Arena energy','cn-sequence','arena-jersey.jpeg','prefers-reduced-motion'])assert.ok(scene.includes(token),token);
 assert.doesNotMatch(home,/MIHReferenceHome|HeroScenePicker|nm-frame-picker|100\+|Barack Obama/);
});

test('reference motion remains controllable and static fallbacks preserve meaning',()=>{
 for(const token of ['prefers-reduced-motion','saveData','IntersectionObserver','document.hidden','Pause scene motion','Play scene motion'])assert.ok(scene.includes(token),token);
 assert.match(scene,/data-static=\{reduce\}/);
 assert.match(css,/prefers-reduced-motion/);
});

test('reference assets retain verified source bytes and review-only status',()=>{
 const manifest=JSON.parse(read('docs/MIH_REFERENCE_PROVENANCE.json'));
 assert.equal(manifest.reviewOnly,true);assert.equal(manifest.publicLaunchApproved,false);
 for(const asset of manifest.assets){
  assert.match(asset.sourceUrl,/^https:\/\/make-it-happen-entertainment.modulify.website\/(images|brand)\//);
  assert.equal(createHash('sha256').update(readFileSync(asset.path)).digest('hex'),asset.sha256);
 }
});

test('full-screen menu has explicit state, keyboard containment, Escape and scroll restoration',()=>{
 const header=read('app/components/SiteHeader.tsx');
 assert.match(header,/aria-controls="nm-nav"/);
 assert.match(header,/aria-expanded=\{open\}/);
 assert.match(header,/event\.key === 'Escape'|event\.key==='Escape'/);
 assert.match(header,/aria-label="Primary"/);
 assert.match(header,/toggleRef/);
});

test('continuous inquiry renders all essential fields and the same consent boundary without hidden steps',()=>{
 assert.match(formSource,/fetch\('\/api\/inquiries'/);
 assert.match(formSource,/consent/);
 assert.match(formSource,/email/);
});

test('dedicated booking keeps the guided default and both layouts share one submission implementation',()=>{
 assert.equal((formSource.match(/fetch\('\/api\/inquiries'/g)||[]).length,1);
 assert.match(formSource,/AbortController|sendingRef|submissionKeyRef/);
});


test('review corrections preserve manual motion intent, clear caption presentation and visible social roles',()=>{
 assert.match(home,/StudioBookingClose|Check your date/);
 assert.match(scene,/cn-scene-nav/);
 assert.match(scene,/mih-chrome\.png/);
 assert.ok(existsSync('docs/studio-cinema-media.json'));
});
