import assert from 'node:assert/strict';
import {test} from 'node:test';
import {bookingDecisionInput,suggestBooking} from '../lib/booking-decision.ts';
import {bookingEventType} from '../lib/booking-context.ts';
test('only enumerated booking cues, no private data or arbitrary text',()=>{
 assert(bookingDecisionInput.safeParse({audience:'team',format:'program'}).success);
 assert(!bookingDecisionInput.safeParse({audience:'team',format:'program',email:'test@example.invalid'}).success);
 assert(!bookingDecisionInput.safeParse({audience:'team',format:'send customer files'}).success);
});
test('unambiguous or incomplete choices never need the provider',async()=>{
 let calls=0; const p=async()=>{calls++;return{choice:'live',probability:1}};
 assert.deepEqual(await suggestBooking({audience:'couple',format:'ceremony'},p),{kind:'wedding',source:'rules'});
 assert.deepEqual(await suggestBooking({audience:'unsure',format:'ceremony'},p),{kind:null,source:'none'});
 assert.equal(calls,0);
});
test('suggests only recognized, sufficiently confident answers and survives failure',async()=>{
 const cue={audience:'team',format:'celebration'};
 for(const answer of [{choice:'corporate',probability:undefined},{choice:'corporate',probability:.55},{choice:'unknown',probability:1}]){
   assert.deepEqual(await suggestBooking(cue,async()=>answer),{kind:null,source:'none'});
 }
 assert.deepEqual(await suggestBooking(cue,async()=>{throw Error('timeout')}),{kind:null,source:'none'});
 assert.deepEqual(await suggestBooking(cue,async()=>({choice:'corporate',probability:.9})),{kind:'corporate',source:'decisions'});
});
test('explicit URL aliases are checked independently of suggestions',()=>{
 assert.equal(bookingEventType('private'),'Private event');
 assert.equal(bookingEventType('constructor'),'');
 assert.equal(bookingEventType(['wedding','corporate']),'');
});
test('game shows, sports and nightlife route without waiting on the model when intent is clear',async()=>{
 const provider=async()=>{throw Error('should not run')};
 for(const [audience,format,kind] of [
  ['team','game-show','corporate'],['sports-team','in-arena','sports'],['promoter','live-show','nightlife'],['couple','reception','wedding'],
 ]){
  assert.equal(bookingDecisionInput.safeParse({audience,format}).success,true);
  assert.deepEqual(await suggestBooking({audience,format},provider),{kind,source:'rules'});
 }
});
