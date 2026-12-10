import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { roomAssistHref, roomBookingHref, roomsPreviewEnabled } from "../lib/rooms-booking.ts";
const get=(p)=>readFile(new URL("../"+p,import.meta.url),"utf8");
test("the cinematic reel explores each editorial room without replacing preselected booking",async()=>{
 const main=await get("app/preview/rooms/rooms.tsx");
 assert.match(main,/className={styles\.explore} href={"\/preview\/rooms\/"\+room\.id}/);
 assert.match(main,/href:"\/booking\?event="\+room\.event/);
 for(const [room,kind] of [["arena","sports"],["weddings","wedding"],["live","nightlife"],["corporate","corporate"]]){
  assert.match(main,new RegExp('id:"'+room+'"[^\\n]+event:"'+kind+'"'));
  assert.equal(roomBookingHref(kind),"/booking?event="+kind);
  assert.equal(roomAssistHref(room),"/preview/rooms/assist?room="+room);
 }
});
test("destinations offer exactly one optional assist link and the preview-only guard holds",async()=>{
 const root=await get("app/preview/rooms/page.tsx");
 const detail=await get("app/preview/rooms/[room]/page.tsx");
 const assist=await get("app/preview/rooms/assist/page.tsx");
 for(const file of [root,detail,assist])assert.match(file,/roomsPreviewEnabled\(process\.env\.VERCEL_ENV, process\.env\.NODE_ENV\)\) notFound\(\)/);
 assert.equal((detail.match(/href={roomAssistHref\(room\.id\)}/g)||[]).length,1);
 assert.match(detail,/href={`\/booking\?event=\$\{room\.event\}`}[^\n]+Check your date/);
 assert.equal(roomsPreviewEnabled("production","production"),false);
 assert.equal(roomsPreviewEnabled("preview","production"),true);
 assert.equal(roomsPreviewEnabled(undefined,"production"),false);
});

test("the reel and bridges jump to the requested room without legacy smooth scroll",async()=>{
 const source=await get("app/preview/rooms/rooms.tsx");
 assert.match(source,/target\.scrollIntoView\(\{block:"start",behavior:"instant"\}\)/);
 assert.match(source,/onClick={event=>jumpToRoom\(event,room\.id\)}/);
 assert.match(source,/onJump={jumpToRoom}/);
 assert.match(source,/event\.metaKey\|\|event\.ctrlKey\|\|event\.shiftKey\|\|event\.altKey/);
});

test("four destination covers and navigation are independent of homepage motion", async()=>{
 const detail=await get("app/preview/rooms/[room]/page.tsx");
 const css=await get("app/preview/rooms/[room]/destination.module.css");
 const rooms=await get("app/preview/rooms/[room]/room-content.ts");
 for(const [component,cover,section] of [["Arena","arenaCover","behind-the-cues"],["Weddings","weddingCover","the-reception"],["Live","liveCover","the-set"],["Corporate","corpCover","the-brief"]]){
  assert.ok(detail.includes("function "+component+"("));
  assert.ok(detail.includes("className={s."+cover+"}"));
  assert.ok(detail.includes('href="#'+section+'"') && detail.includes('id="'+section+'"'));
 }
 assert.ok(rooms.includes("/media/rooms-preview/corporate-delta-tarmac.webp"));
 assert.ok(rooms.includes("/media/selected/redbull-vehicle-original.jpeg"));
 assert.match(css,/prefers-reduced-motion:no-preference/);
 assert.match(css,/\.still\[data-motion="scene"\] \.mediaBox img/);
 assert.doesNotMatch(detail,/<canvas|autoPlay|use client/);
});
