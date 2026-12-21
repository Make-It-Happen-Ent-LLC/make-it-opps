import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const home=readFileSync('app/components/CinemaHome.tsx','utf8');
test('hero uses the approved arena clip, destination cuts, and explicit playback controls',()=>{
 assert.match(home,/arena-hero-original-720\.mp4/);
 assert.match(home,/arena-hero-poster\.jpg/);
 for (const route of ['/sports','/weddings','/corporate-events','/live']) assert.ok(home.includes(`href:"${route}"`) || home.includes(`href:'${route}'`), route);
 const motion=readFileSync('app/components/CinemaMotion.tsx','utf8');
 assert.match(motion,/Pause motion/);
 assert.match(motion,/prefers-reduced-motion/);
 assert.match(motion,/document.hidden/);
 assert.match(motion,/saveData/);
 for(const file of ['public/media/arena-hero-original-720.mp4','public/media/arena-hero-poster.jpg']) assert.ok(existsSync(file),file);
});
test('persistent inquiry boundaries remain intact without a legacy database binding',()=>{
 const inquiry=readFileSync('app/api/inquiries/route.ts','utf8');
 assert.match(inquiry,/persistNeonInquiry/);
 assert.match(inquiry,/consent: z.literal\(true\)/);
 assert.match(inquiry,/submissionKey/);
 assert.doesNotMatch(inquiry,/binding\.batch/);
 assert.equal(existsSync('.openai/hosting.json'), false);
});
test('public header keeps the booking path and brand mark',()=>{
 const header=readFileSync('app/components/SiteHeader.tsx','utf8');
 assert.match(header,/Check your date/);
 assert.match(header,/mih-demo-logo.png/);
 assert.match(header,/aria-label="Primary"/);
});
