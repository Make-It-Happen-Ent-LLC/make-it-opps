import assert from 'node:assert/strict';
import { test } from 'node:test';
import { suggestBooking } from '../lib/booking-decision.ts';
import { buildRoomsAssistSpec, roomsAssistCatalog, roomsOpenBookingAction, validateRoomsAssistSpec } from '../lib/rooms-booking-catalog.ts';
import { roomAssistHref, roomBookingHref, roomsPreviewEnabled } from '../lib/rooms-booking.ts';
import { readRoomsBookingCue, requestRoomBookingDecision } from '../lib/rooms-subq-decisions.ts';

const cue = { audience: 'team', format: 'celebration' };
const offline = { kind: null, source: 'none' };
const credentials = 'test-fixture-not-a-key';
const sample = {
  model: 'subq-snap-1.3',
  answers: { event: { type: 'choice', choice: 'corporate', confidence: 0.91,
    probabilities: { wedding: 0, corporate: 0.91, gala: 0.09, live: 0, private: 0, sports: 0, nightlife: 0, unknown: 0 } } },
};
const mock = (body) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });

test('safe room routes and the deploy guard reject arbitrary values and production', () => {
  for (const id of ['arena', 'weddings', 'live', 'corporate']) assert.equal(roomAssistHref(id), `/preview/rooms/assist?room=${id}`);
  for (const bad of ['constructor', 'https://evil.invalid', '../admin', { room: 'arena' }, ['arena']]) {
    assert.equal(roomAssistHref(bad), '/preview/rooms/assist');
    assert.equal(roomBookingHref(bad), '/booking');
  }
  for (const [env, mode, allow] of [['preview', 'production', true], ['production', 'development', false], [undefined, 'production', false], [undefined, 'development', true]]) {
    assert.equal(roomsPreviewEnabled(env, mode), allow);
  }
});

test('JSON render catalog only generates a canonical suggestion and one checked route', () => {
  assert.ok(roomsAssistCatalog);
  const spec = buildRoomsAssistSpec({ kind: 'corporate', source: 'decisions' });
  assert.equal(validateRoomsAssistSpec(spec).success, true);
  assert.deepEqual(spec.elements.open.on.click, { action: 'open_booking', params: { kind: 'corporate' } });
  for (const unsafe of [
    { ...spec, state: { secret: 'unsafe' } },
    { ...spec, elements: { ...spec.elements, ghost: { type: 'Secret', props: {} } } },
    { ...spec, elements: { ...spec.elements, open: { ...spec.elements.open, on: { click: { action: 'setState', params: { kind: 'corporate' } } } } } },
    { ...spec, elements: { ...spec.elements, open: { ...spec.elements.open, on: { click: { action: 'open_booking', params: { kind: 'wedding' } } } } } },
    { ...spec, elements: { ...spec.elements, open: { ...spec.elements.open, props: { label: 'x', kind: 'admin', href: 'https://evil.invalid' } } } },
  ]) assert.equal(validateRoomsAssistSpec(unsafe).success, false);
  let clicked = '';
  assert.equal(roomsOpenBookingAction({ kind: 'sports' }, (href) => { clicked = href; }), true);
  assert.equal(clicked, '/booking?event=sports');
  assert.equal(roomsOpenBookingAction({ kind: 'sports', href: '//evil.invalid' }, () => assert.fail()), false);
  assert.deepEqual(buildRoomsAssistSpec({ kind: 'javascript:alert(1)', source: 'decisions' }), buildRoomsAssistSpec(offline));
});

test('bounded JSON hints reject excess bytes, free text and contact fields', async () => {
  assert.equal((await readRoomsBookingCue(mock(cue).body)).success, true);
  for (const invalid of [{ ...cue, email: 'person@example.invalid' }, { audience: 'team', format: 'A'.repeat(300) }, { audience: 'custom message', format: 'celebration' }]) {
    assert.equal((await readRoomsBookingCue(mock(invalid).body)).success, false);
  }
});

test('the mock provider receives only two enums, pinned URL/model, one timeout, no redirects', async () => {
  const calls = [];
  const result = await requestRoomBookingDecision(cue, credentials, async (url, init) => {
    calls.push(url);
    assert.equal(url, 'https://api.subq.ai/v1/systemone');
    assert.equal(init.redirect, 'error');
    assert.equal(init.method, 'POST');
    assert.ok(init.signal);
    assert.equal(init.headers.authorization, `Bearer ${credentials}`);
    const sent = JSON.parse(init.body);
    assert.equal(sent.model, 'subq-snap-1.3');
    assert.deepEqual(sent.state, cue);
    assert.deepEqual(Object.keys(sent.questions), ['event']);
    return mock(sample);
  });
  assert.equal(calls.length, 1);
  assert.deepEqual(result, { choice: 'corporate', probability: 0.91 });
  assert.deepEqual(await suggestBooking(cue, async () => result), { kind: 'corporate', source: 'decisions' });
});

test('passes rules first and fails closed on unavailable, invalid, or conflicting provider answers', async () => {
  let calls = 0;
  const unexpected = async () => { calls++; throw Error('mock provider offline'); };
  assert.deepEqual(await suggestBooking({ audience: 'team', format: 'program' }, unexpected), { kind: 'corporate', source: 'rules' });
  assert.deepEqual(await suggestBooking({ audience: 'unsure', format: 'program' }, unexpected), offline);
  assert.equal(calls, 0);
  assert.deepEqual(await suggestBooking(cue), offline);
  const modelMismatch = { ...sample, model: 'other' };
  const aboveOne = structuredClone(sample); aboveOne.answers.event.probabilities.corporate = 1.2;
  const missing = structuredClone(sample); delete missing.answers.event.probabilities.private;
  const contradictory = structuredClone(sample); contradictory.answers.event.choice = 'gala';
  const unknown = structuredClone(sample); unknown.answers.event.choice = 'unknown';
  const confidenceLow = structuredClone(sample); confidenceLow.answers.event.confidence = 0.55;
  const tooLarge = { ...sample, note: 'x'.repeat(17000) };
  const provider = async (fixture) => requestRoomBookingDecision(cue, credentials, fixture);
  for (const fixture of [modelMismatch, aboveOne, missing, contradictory, unknown, confidenceLow, tooLarge]) {
    assert.deepEqual(await suggestBooking(cue, () => provider(async () => mock(fixture))), offline);
  }
  assert.deepEqual(await suggestBooking(cue, () => provider(async () => new Response(null, { status: 402 }))), offline);
  assert.deepEqual(await suggestBooking(cue, () => provider(async () => { throw DOMException('Timed out', 'TimeoutError'); })), offline);
  assert.deepEqual(await requestRoomBookingDecision({ ...cue, email: 'hidden' }, credentials, unexpected), { choice: null, probability: null });
  assert.equal(calls, 0);
}); 
