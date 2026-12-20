import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {allowedInquiryEvent, buildCompactInquirySpec, inquirySubmissionKey, prepareCompactInquiry, validateCompactInquirySpec, validInquiryDate} from '../lib/compact-inquiry-spec.ts';
import { dateInCentralTime, destinationBooking, isRequestDate, monthDates, moveMonth } from '../lib/destination-booking.ts';

test('four unique destinations route to pre-existing canonical event types and capture different intent', () => {
 assert.deepEqual(Object.values(destinationBooking).map(x=>x.eventType), ['Corporate event','Wedding','Sports / Arena','Artist / Live Performance']);
 for (const key of ['title','dateLabel','intentLabel','venueLabel','detailsLabel','dateStepTitle','contactsTitle']) assert.equal(new Set(Object.values(destinationBooking).map(p=>p[key])).size,4,key);
});
test('Central calendar does not change dates at UTC midnight and handles DST',()=>{
 assert.equal(dateInCentralTime(new Date('2026-01-01T02:10:00Z')),'2025-12-31');
 assert.equal(dateInCentralTime(new Date('2026-07-01T05:10:00Z')),'2026-07-01');
});
test('month layout handles leap years, Sunday start, and date navigation',()=>{
 assert.equal(monthDates('2028-02').days.at(-1),'2028-02-29');
 assert.equal(monthDates('2027-02').days.length,28);
 assert.equal(monthDates('2026-11').leading,0);
 assert.equal(moveMonth('2026-12',1),'2027-01');
 assert.equal(moveMonth('2026-01',-1),'2025-12');
 assert.throws(()=>monthDates('2026-13'), RangeError);
});
test('only real, non-past dates inside the displayed horizon can advance',()=>{
 for (const invalid of ['', '2026-02-29','2026-11-31','2026-11-27','2030-01-01','01/01/2027']) assert.equal(isRequestDate(invalid,'2026-11-28','2029-11'),false,invalid);
 assert.equal(isRequestDate('2026-11-28','2026-11-28','2029-11'),true);
 assert.equal(isRequestDate('2028-02-29','2026-11-28','2029-11'),true);
});

test('every destination uses the strict official JSON renderer graph and never a grid',()=>{
 const local=path=>readFileSync(new URL(path,import.meta.url),'utf8');
 const component=local('../app/components/DestinationBooking.tsx');
 assert.match(component,/defineRegistry/);
 assert.match(component,/<JSONUIProvider registry=\{registry\}><Renderer spec=\{spec\}/);
 assert.match(component,/type="date"/);
 assert.match(component,/Date flexible/);
 assert.match(component,/doesn’t reserve a date/);
 assert.doesNotMatch(component,/monthDates|Next month|Previous month/);
 assert.match(component,/method="post" action="\/api\/inquiries"/);
 assert.match(component,/disabled=\{!hydrated/);
 assert.match(component,/leadId/);
 for(const profile of Object.values(destinationBooking)){
  const spec=buildCompactInquirySpec(profile);
  assert.equal(spec?.elements.event.props.event,profile.eventType);
  assert.equal(spec?.elements.date.props.label,profile.dateLabel);
  assert.deepEqual(spec?.elements.fields.children,['event','date','format','contact','details','consent']);
 }
 const generic=Object.fromEntries(Object.entries(destinationBooking.weddings).filter(([key])=>key !== "eventType"));
 assert.equal(buildCompactInquirySpec(generic)?.elements.event.type,'EventSelect');
});
test('the authored registry rejects malformed nodes, remote actions, props, and extra graph entries',()=>{
 const base=buildCompactInquirySpec(destinationBooking.corporate);
 assert.ok(base);
 for(const modify of [
  s=>{s.root='__proto__'},
  s=>{s.state={consent:true}},
  s=>{s.elements.hidden={type:'Button',props:{},children:[]}},
  s=>{s.elements.consent.on={press:{action:'send'}}},
  s=>{s.elements.date.props.foo='bar'},
  s=>{s.elements.date.props.label=''.padEnd(250,'x')},
  s=>{s.elements.date.type='Unknown'},
  s=>{s.elements.date.children=['fields']},
  s=>{s.elements.fields.children.reverse()},
  s=>{s.elements.event.props.event='Unexpected'},
  s=>{s.elements.format.props.options=[]}
 ]){
  const changed=structuredClone(base);
  modify(changed);
  assert.equal(validateCompactInquirySpec(changed),null);
 }
 for(const input of [null,{},false,{root:'fields'},'fields',[]]) assert.equal(validateCompactInquirySpec(input),null);
});
test('date validation accepts flexible requests and rejects ambiguous, invalid and past dates',()=>{
 for(const value of ['2026-12-09','2030-02-30','2030-02-29','1/1/2030','2030-02-31','2030-13-01','2030-01-01T00:00:00Z']) assert.equal(validInquiryDate(value,'2026-12-10'),false,value);
 for(const value of ['','2026-12-10','2028-02-29','2030-01-01']) assert.equal(validInquiryDate(value,'2026-12-10'),true,value);
});
test('the existing inquiry contract is consent-gated, fixed to destination, and keeps native date exactly',()=>{
 const profile=destinationBooking.live;
 const form=new FormData();
 const meta={sourcePage:'/preview/rooms/live',referrer:'',search:'?utm_source=fixture',startedAt:0,today:'2026-12-10'};
 for(const [key,value] of Object.entries({firstName:'Fixture',email:'example@example.test',eventType:'Other',eventDate:'2030-04-12',format:'Opening set',details:'Short set'})) form.set(key,value);
 assert.equal(prepareCompactInquiry(form,profile,meta),null);
 form.set('consent','on');
 const answer=prepareCompactInquiry(form,profile,meta);
 assert.equal(answer.eventType,'Artist / Live Performance');
 assert.equal(answer.eventDate,'2030-04-12');
 assert.equal(answer.details,'Selected format: Opening set\nShort set');
 assert.equal(answer.utmSource,'fixture');
 form.set('eventDate','');
 assert.equal(prepareCompactInquiry(form,profile,meta).eventDate,null);
 form.set('website','bot');
 assert.equal(prepareCompactInquiry(form,profile,meta),null);
});
test('same-payload retries reuse a key and changed requests never inherit it',()=>{
 const first=inquirySubmissionKey(null,'original',()=> 'key1');
 assert.equal(inquirySubmissionKey(first,'original',()=> 'should-not-run'),first);
 assert.deepEqual(inquirySubmissionKey(first,'edited',()=> 'key2'),{fingerprint:'edited',key:'key2'});
});

test('public entry accepts only canonical preselected event types; invalid deep-link values stay blank',()=>{
 const generic=Object.fromEntries(Object.entries(destinationBooking.weddings).filter(([key])=>key !== "eventType"));
 for(const name of ['Corporate event','Nightlife / Club','Private event','Gala / nonprofit','Artist / Live Performance']){
  assert.equal(allowedInquiryEvent(name),name);
  assert.equal(buildCompactInquirySpec({...generic,initialEventType:name}).elements.event.props.initialEvent,name);
 }
 for(const value of ['private','toString','<script>','Private event ',null,undefined]){
  assert.equal(allowedInquiryEvent(value),undefined);
  assert.deepEqual(buildCompactInquirySpec({...generic,initialEventType:value}).elements.event.props,{});
 }
 assert.equal(buildCompactInquirySpec({...destinationBooking.live,initialEventType:'Private event'}).elements.event.props.event,'Artist / Live Performance');
});
