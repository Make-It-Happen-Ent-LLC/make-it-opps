import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { roomAssistHref, roomBookingHref } from "../lib/rooms-booking.ts";
const get=(p)=>readFile(new URL("../"+p,import.meta.url),"utf8");
test("the cinematic reel explores each editorial room without replacing preselected booking",async()=>{
 const main=await get("app/rooms/rooms.tsx");
 assert.ok(main.includes('legacyReviewHref(room.id)'));
 assert.match(main,/href:"\/booking\?event="\+room\.event/);
 for(const [room,kind] of [["arena","sports"],["weddings","wedding"],["live","nightlife"],["corporate","corporate"]]){
  assert.match(main,new RegExp('id:"'+room+'"[^\\n]+event:"'+kind+'"'));
  assert.equal(roomBookingHref(kind),"/booking?event="+kind);
  assert.equal(roomAssistHref(room),"/rooms/assist?room="+room);
 }
});
test("legacy redirects preserve room context and the decision API keeps its guards",async()=>{
 const redirect=await get("app/preview/rooms/[[...slug]]/page.tsx");
 assert.match(redirect,/permanentRedirect/);
 assert.match(redirect,/roomAssistHref/);
 const assist=await get("app/rooms/assist/room-booking-assist.tsx");
 assert.ok(assist.includes("fetch('/api/rooms/decide'"));
 const endpoint=await get("app/api/rooms/decide/route.ts");
 for(const guard of ["get('origin')","application/json","readRoomsBookingCue","enforceNeonPublicRateLimit","RATE_LIMIT_SALT","roomSuggestion.safeParse"]) assert.ok(endpoint.includes(guard));
 assert.doesNotMatch(endpoint,/VERCEL_ENV/);
});

test("the reel and bridges jump to the requested room without legacy smooth scroll",async()=>{
 const source=await get("app/rooms/rooms.tsx");
 assert.match(source,/target\.scrollIntoView\(\{block:"start",behavior:"instant"\}\)/);
 assert.match(source,/onClick={event=>jumpToRoom\(event,room\.id\)}/);
 assert.match(source,/onJump={jumpToRoom}/);
 assert.match(source,/event\.metaKey\|\|event\.ctrlKey\|\|event\.shiftKey\|\|event\.altKey/);
});
