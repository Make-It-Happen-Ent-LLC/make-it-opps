import test from 'node:test';
import assert from 'node:assert/strict';
import { parseEventLine, readBookingDraft, makeBlueprint, validatedBlueprint, splitContactName, bookingDraftWithBlueprint } from '../lib/flagship-planner.ts';
test('quick fill recognizes readable dates, guest count, venue, and music',()=>{
  assert.deepEqual(parseEventLine('Wedding Oct 17 at Machine Shop, 180 guests, R&B + House','2026-11-01'),{date:'2027-10-17',venue:'Machine Shop',guests:180,event:'Wedding',vibes:['90s R&B','House']});
  assert.equal(parseEventLine('2027-02-31 at Union Depot','2026-11-01').date,undefined);
});
test('draft accepts only explicit event details and never contact values',()=>{
  const draft=readBookingDraft('{"step":2,"firstName":"John","email":"private@example.com","event":"Corporate event","guests":"120","date":"2027-01-02","vibes":["House"],"flexible":false}');
  assert.equal(draft.event,'Corporate event');
  assert.equal(draft.guests,'120');
  assert.equal('firstName' in draft,false);
  assert.equal('email' in draft,false);
  assert.equal(readBookingDraft('{"step":99,"event":"constructor","date":"2027-02-31"}').step,0);
});
test('rebuild a received blueprint from allowed inputs only',()=>{
  const plan=makeBlueprint({event:'Wedding',scale:'Mid-size',guests:80,vibes:['House']});
  const checked=validatedBlueprint({...plan,phases:[{name:'Untrusted',direction:'INSERT'}]});
  assert.deepEqual(checked,plan);
  assert.equal(validatedBlueprint({...plan,event:'unknown'}),null);
  assert.equal(bookingDraftWithBlueprint(readBookingDraft(null),plan).step,1);
});
test('single name field can persist a single name or preserve remaining surname parts',()=>{
  assert.deepEqual(splitContactName('  Jordan   Van Townsend  '), { firstName:'Jordan', lastName:'Van Townsend' });
  assert.deepEqual(splitContactName('Jordan'), { firstName:'Jordan',lastName:'' });
});
import { boundedText, completionTextStream } from '../lib/flagship-stream.ts';
test('completion stream joins textual deltas across split network chunks and drops metadata', async()=>{
  const encoder=new TextEncoder();
  const fake=new ReadableStream({start(c){for(const chunk of ['da','ta: {"choices":[{"delta":{"content":"Arrival"}}]}\n\n','data: {"choices":[]}\n','data: {"choices":[{"delta":{"content":" / Peak"}}]}\r\n','data: [DONE]\n'])c.enqueue(encoder.encode(chunk));c.close();}});
  assert.equal(await new Response(completionTextStream(fake)).text(),'Arrival / Peak');
});
test('bounded request reading rejects chunked bodies above the byte cap',async()=>{
  await assert.rejects(boundedText(new Request('https://example.invalid/',{method:'POST',body:'123456'}),5),RangeError);
});
