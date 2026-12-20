import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url),'utf8');

test('Live and Music destinations are available without a preview gate',()=>{
  for(const route of ['live','music']){
    const page = read(`app/components/destinations/${route}/content.tsx`);
    assert.doesNotMatch(page,/roomsPreviewEnabled/);
    assert.match(page,/robots:\s*\{\s*index:\s*false,\s*follow:\s*false\s*\}/);
    assert.match(page,/SiteHeader/);
    assert.match(page,/SiteFooter/);
  }
});

test('Live stages the exact supplied mic, decks, warm shots in dominant chapters',()=>{
  const story=read('app/components/destinations/live/live-story.tsx');
  const stages=[...story.matchAll(/file:"(\d+-\w+-\w+)"/g)].map(([,scene])=>scene);
  assert.deepEqual(stages.slice(0,4),['01-mic-master','01-mic-plate','02-booth-master','03-warm-master']);
  assert.equal((story.match(/scrollTrigger:/g)||[]).length,1);
  assert.match(story,/timeline\.to\(text,\{autoAlpha:1/);
  assert.match(story,/clipPath:/);
  assert.match(read('app/components/destinations/live/live-scroll.module.css'),/position:sticky/);
  assert.match(story,/prefers-reduced-motion: no-preference/);
  assert.match(story,/mm\.revert\(\)/);
  assert.match(story,/href="#booking-dates"/);
  assert.match(story,/<details className=\{s\.studies\}>/);
  assert.match(story,/data-paper=\{study\.paper/);
  assert.match(story,/fetchPriority=\{i===0\?"high":"low"\}/);
  const known={
    '01-mic-master':'92602ff6d67723d16ee738d885962b6b869a1cdcecd3c6d3c2d47a0c4e2fd8ed',
    '01-mic-plate':'efa4bafac3295783933a9b6c811187f35d81f71aa71260d882c1b4c7f41c7ee0',
    '01-mic-subject':'aa108309324857fc7c10a3d08d6dd8a7f7632b20a4f1006f6dedfd5d60e01d96',
    '02-booth-master':'ae6c171ba5b63a5e75958cd64d15d880541786f0eba35475f619ef44054a49fb',
    '02-booth-plate':'bac3da1515339d0cc2c3f1ef0d0eb4ffae6b5d556494e7f088f7739ffba23704',
    '02-booth-subject':'ee02b091e9f430d82d239572952d61e30f4d860e2dc7f6357c63e57ac3e3ef4b',
    '03-warm-master':'fe7ac58728951df5655da78dcdd0ceab827e9becfaee6277cf1b3667f2ce126e',
    '03-warm-plate':'1ead16ad1e1c30291400e3bceef650f86fd13bc1ae288dc7d6e12bb5a45c042e',
    '03-warm-subject':'a317ef5afbff74cbfbb51336040b7484707a8f60e1d62562e516bf35a7d92c69',
  };
  for(const [shot,expected] of Object.entries(known)) {
    const bytes=readFileSync(new URL(`../public/media/review/djys/live/${shot}.jpeg`,import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),expected);
  }
});
test('Music uses curated stills, not players and the date flow remains live',()=>{
  const page=read('app/components/destinations/music/content.tsx');
  assert.doesNotMatch(page,/<video|<iframe|OfficialVideoSelections|MediaArchive/);
  assert.match(page,/02-booth-plate\.jpeg/);
  assert.match(page,/href="\/live#booking-dates"/);
  assert.match(read('app/components/destinations/live/content.tsx'),/<VerticalEditorial category="live" posts=\{posts\}/);
  assert.match(read('app/components/destinations/live/content.tsx'),/<DestinationBooking variant="live"/);
});
test('Sports preserves display frame, actual logo and single openable inquiry',()=>{
  const page=read('app/components/destinations/arena/content.tsx');
  const film=read('app/components/destinations/arena/sports-film.tsx');
  assert.match(film,/title: "Game night", image: "IMG_5056\.jpeg"/);
  assert.match(film,/src="\/media\/ys-monogram-gold-trim\.webp"/);
  assert.match(film,/onClick=\{openInquiry\}/);
  assert.match(film,/inquiry\.current\.open=true/);
  assert.match(film,/target\.focus/);
  assert.match(film,/<details id="sports-inquiry"/);
  assert.equal((page.match(/<DestinationBooking variant="sports"/g)||[]).length,1);
  assert.doesNotMatch(page,/<video|<iframe/);
});

