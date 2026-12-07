import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {djYsPages} from '../lib/djys-pages.ts';
const read=path=>readFileSync(path,'utf8');
test('refinement preserves the original public composition cascade without the rejected redesign',()=>{const layout=read('app/layout.tsx');for(const css of ['noma','restored','public-v2','polish','impeccable','setlist','event-world','demo-type-entrance','official-videos','public-header','fonts','admin-v2','refinement'])assert.ok(layout.includes(`'./${css}.css'`),css);for(const css of ['public-system','operations','base'])assert.ok(!layout.includes(`'./${css}.css'`));const css=read('app/refinement.css');assert.doesNotMatch(css,/\.nm-hero\s*\{|\.px-hero\s*\{|font-style:\s*normal|\.nm-mosaic\s*\{|\.nm-process\s*\{/)});
test('studio cinema heroes, scene changes, and wedding story remain intact',()=>{
  const home=read('app/components/StudioHome.tsx');
  const scene=read('app/components/StudioScene.tsx');
  for(const token of ['StudioScene','ArtistWorld','st-experiences','StudioBookingClose'])assert.ok(home.includes(token),token);
  for(const token of ['cn-sequence','arena-jersey.jpeg','cinema/stage.mp4','cinema/corporate.mp4','prefers-reduced-motion'])assert.ok(scene.includes(token),token);
  const wedding=read('app/components/WeddingExperience.tsx');
  assert.match(wedding,/st-wedding/);
  assert.match(wedding,/<em>Love\.<\/em><span>AT FULL<\/span><span>VOLUME\.<\/span>/);
  assert.doesNotMatch(wedding,/nl-wedding|WeddingHeroAtmosphere|MIHReferenceHome/);
  assert.equal(djYsPages.about.headline,'One instinct. Every room.');
  assert.equal(djYsPages['corporate-events'].headline,'Hit every cue. Move the room.');
});
test('credential motion preserves safe controls and qualified source context without ornamental stars or a dead anchor',()=>{const marquee=read('app/components/CredentialMarquee.tsx');const text=marquee+read('app/components/PublishedCredentials.tsx');assert.doesNotMatch(text,/Obama|100\+|✳|href="#published-credentials-title"/);assert.match(text,/sportplaylists.com/);assert.match(marquee,/href="\/press#published-credentials-title"/);assert.match(marquee,/aria-pressed=\{paused\}/);assert.match(marquee,/ys-marquee-divider/);});
test('owner-cropped wedding hero stays authentic with mobile dip crop and wedding booking context', () => {
  const wedding = read('app/components/WeddingExperience.tsx');
  assert.match(wedding, /st-wedding/);
  assert.match(wedding, /Love\./);
  assert.match(wedding, /AT FULL/);
  assert.match(wedding, /VOLUME/);
  assert.match(wedding, /AvailabilityForm/);
  assert.match(wedding, /initialEventType="Wedding"|Wedding/);
  assert.doesNotMatch(wedding, /nl-wedding|WeddingHeroAtmosphere/);
});

test('live film keeps its authentic source and uses a traceable uncropped portrait poster',()=>{
 const home=read('app/components/NomaJourney.tsx'),css=read('app/refinement.css');
 assert.match(home,/<video controls playsInline preload="none" poster="\/media\/archive\/poster-14-crowd.jpg"/);
 assert.match(home,/<source src="\/media\/archive\/reel-14.mp4"/);
 assert.match(css,/\.public-site \.nm-film video \{[^}]*aspect-ratio: 9 \/ 16;[^}]*object-fit: contain;/);
 const placement=JSON.parse(read('docs/REFINEMENT_MEDIA_PLACEMENT.json')).changes.find(asset=>asset.slot==='home-live-film');
 assert.equal(placement.sourceFrameSeconds,5);
 assert.equal(createHash('sha256').update(readFileSync('public'+placement.asset)).digest('hex'),placement.sha256);
});
