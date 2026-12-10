import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url),'utf8');

test('only protected noindex routes serve these Live and Music previews',()=>{
  for(const route of ['live','music']){
    const page = read(`app/preview/rooms/${route}/page.tsx`);
    assert.match(page,/if \(!roomsPreviewEnabled\(process\.env\.VERCEL_ENV, process\.env\.NODE_ENV\)\) notFound\(\)/);
    assert.match(page,/robots: \{ index: false, follow: false \}/);
    assert.match(page,/SiteHeader/);
    assert.match(page,/SiteFooter/);
  }
});

test('Live stages the exact supplied mic, decks, warm shots in dominant chapters',()=>{
  const story=read('app/preview/rooms/live/live-story.tsx');
  const stages = [...story.matchAll(/data-live-scene="(\w+)"/g)].map(([,scene])=>scene);
  assert.deepEqual(stages,['mic','booth','decks','warm']);
  assert.match(story,/prefers-reduced-motion: no-preference/);
  assert.match(story,/mm\.revert\(\)/);
  assert.match(story,/href="#booking-dates"/);
  assert.match(story,/<details className=\{s\.studies\}>/);
  assert.match(story,/data-paper=\{study\.paper/);
  assert.equal((story.match(/fetchPriority="high"/g)||[]).length,1);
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
test('Music reuses official playable sources and can route to the actual Live date flow',()=>{
  const page=read('app/preview/rooms/music/page.tsx');
  assert.match(page,/<OfficialVideoSelections kind="mix"/);
  assert.match(page,/<MediaArchive\s*\/>/);
  assert.match(page,/href="\/preview\/rooms\/live#booking-dates"/);
  assert.match(read('app/preview/rooms/live/page.tsx'),/<VerticalEditorial category="live" posts=\{posts\}/);
  assert.match(read('app/preview/rooms/live/page.tsx'),/<DestinationBooking variant="live"/);
});
