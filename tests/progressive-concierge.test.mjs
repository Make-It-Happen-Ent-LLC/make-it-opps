import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildProgressiveInquirySpec,prepareCompactInquiry,validateCompactInquirySpec} from '../lib/compact-inquiry-spec.ts';
import {progressiveInquiryProfile,conciergeStepError} from '../lib/progressive-inquiry.ts';
import {destinationBooking} from '../lib/destination-booking.ts';
const generic={dateLabel:'Event date',intentLabel:'Event type',formats:[],venueLabel:'Venue',venuePlaceholder:'Venue or city',detailsLabel:'Details',detailsPlaceholder:'Tell us more'};
test('approved event types determine a typed destination-specific question graph without locking a public selection',()=>{
 for(const [name,profile] of Object.entries(destinationBooking)){
   const adapted=progressiveInquiryProfile(generic,profile.eventType);
   assert.equal(adapted.eventType,undefined,name);
   assert.deepEqual(adapted.formats,profile.formats,name);
   const spec=buildProgressiveInquirySpec(adapted);
   assert.equal(spec.elements.event.type,'EventSelect');
   assert.equal(spec.elements.format.props.label,profile.intentLabel);
   assert.equal(validateCompactInquirySpec(spec).root,'fields');
 }
 const scoped=progressiveInquiryProfile(destinationBooking.sports,'Wedding');
 assert.equal(scoped.eventType,'Sports / Arena');
 assert.equal(buildProgressiveInquirySpec(scoped).elements.event.type,'EventBadge');
 assert.equal(buildProgressiveInquirySpec(progressiveInquiryProfile(generic,'<script>')).elements.format,undefined);
});
test('only user-confirmed event and valid date advance; contact and consent remain protected by existing payload contract',()=>{
 const form=new FormData();
 assert.ok(conciergeStepError(1,form,generic,'2026-12-22'));
 form.set('eventType','Wedding');
 assert.equal(conciergeStepError(1,form,generic,'2026-12-22'),null);
 form.set('eventDate','2026-12-21');
 assert.ok(conciergeStepError(2,form,generic,'2026-12-22'));
 form.set('eventDate','');
 assert.equal(conciergeStepError(2,form,generic,'2026-12-22'),null);
 assert.equal(prepareCompactInquiry(form,generic,{today:'2026-12-22',sourcePage:'/booking',referrer:'',search:'',startedAt:0}),null);
});
test('booking decisions use request-scoped OIDC and the progressive form keeps durable receipt validation',()=>{
 const route=readFileSync(new URL('../app/api/booking-decision/route.ts',import.meta.url),'utf8');
 const form=readFileSync(new URL('../app/components/DestinationBooking.tsx',import.meta.url),'utf8');
 assert.match(route,/getVercelOidcToken\(\)/);
 assert.match(route,/decisionModel\('typesafe-ai\/jev'\)/);
 assert.doesNotMatch(route,/process\.env\.AI_GATEWAY_API_KEY/);
 assert.match(form,/BookingDecisionAssist/);
 assert.match(form,/buildProgressiveInquirySpec/);
 assert.match(form,/leadId/);
 assert.match(form,/request.*received/i);
});
