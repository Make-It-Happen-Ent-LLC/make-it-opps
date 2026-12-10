import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { bookingEventType } from '../lib/booking-context.ts';

const studio = readFileSync(new URL('../app/components/StudioScene.tsx', import.meta.url), 'utf8');
const route = readFileSync(new URL('../app/[...slug]/page.tsx', import.meta.url), 'utf8');
const booking = readFileSync(new URL('../app/components/AvailabilityForm.tsx', import.meta.url), 'utf8');

test('the scene registry hands off only supported, editable event aliases', () => {
  for (const [scene, alias, label] of [
    ['Arena energy', 'sports', 'Sports / Arena'],
    ['Your night', 'wedding', 'Wedding'],
    ['On stage', 'live', 'Artist / Live Performance'],
    ['Corporate', 'corporate', 'Corporate event'],
  ]) {
    assert.match(studio, new RegExp(`name:'${scene}',bookingEvent:'${alias}'`));
    assert.equal(bookingEventType(alias), label);
  }
  assert.equal(bookingEventType(undefined), '');
});

test('the fallback link stays neutral unless the frame was chosen explicitly', () => {
  assert.match(studio, /\[chosenScene,setChosenScene\]=useState<number\|null>\(null\)/);
  assert.match(studio, /href=\{chosenScene===index\?`\/booking\?event=\$\{item\.bookingEvent\}`:'\/booking'\}/);
  assert.match(studio, /const choose=\(index:number\)=>\{[^\n]*setChosenScene\(index\)/);
});

test('only explicit scene controls add intent, while autoplay clears it', () => {
  assert.equal([...studio.matchAll(/setChosenScene\(/g)].length, 2);
  assert.match(studio, /onComplete:\(\)=>\{[^\n]*setChosenScene\(null\);setScene\(next\)/);
  assert.match(studio, /onClick=\{\(\)=>choose\(index\)\}/);
});

test('existing website query adapter and editable form are the destination', () => {
  assert.match(route, /const initialEventType = bookingEventType\(query\.event\)/);
  assert.match(route, /initialEventType=\{initialEventType\}/);
  assert.match(booking, /useState<string>\(initialEventType\)/);
  assert.match(booking, /onChange=\{\(\)=>\{setEventType\(choice\)/);
});
