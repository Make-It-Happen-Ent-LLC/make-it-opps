import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const home=readFileSync('app/components/NomaJourney.tsx','utf8');
test('hero uses the exact approved arena clip, four service scenes, and explicit playback controls',()=>{
 assert.match(home,/arena-hero-original-1080\.mp4/);assert.match(home,/arena-hero-original-720\.mp4/);
 assert.match(home,/\(v\+1\)%4/);assert.match(home,/Pause hero motion/);assert.match(home,/prefers-reduced-motion/);assert.match(home,/document.hidden/);
 for(const file of ['public/media/arena-hero-original-1080.mp4','public/media/arena-hero-original-720.mp4','public/media/arena-hero-poster.jpg','public/models/djys-monogram.glb'])assert.ok(existsSync(file),file);
});
test('persistent resources and inquiry boundaries remain intact',()=>{
 const host=JSON.parse(readFileSync('.openai/hosting.json','utf8'));assert.equal(host.d1,'DB');assert.equal(host.r2,'FILES');
 const inquiry=readFileSync('app/api/inquiries/route.ts','utf8');assert.match(inquiry,/binding\.batch/);assert.match(inquiry,/consent: z.literal\(true\)/);assert.match(inquiry,/submissionKey/);
});
test('canonical logo loads progressively with static fallback',()=>{
 const loader=readFileSync('app/components/MonogramReveal.tsx','utf8');assert.match(loader,/IntersectionObserver/);assert.match(loader,/prefers-reduced-motion/);assert.match(loader,/djys-monogram-studio\.webp/);
 const canvas=readFileSync('app/components/MonogramCanvas.tsx','utf8');assert.match(canvas,/frameloop="demand"/);assert.match(canvas,/Math.PI\/2/);
});
test('controller is centered in the archive with canonical twin jog marks and motion fallback',()=>{
 assert.match(home,/<ScrollController\/>/);
 const loader=readFileSync('app/components/ScrollController.tsx','utf8');
 assert.match(loader,/prefers-reduced-motion/);assert.match(loader,/CanvasErrorBoundary/);
 for(const file of ['public/models/djys-flx10.glb','public/media/djys-flx10-poster.png'])assert.ok(existsSync(file));
 const bytes=readFileSync('public/models/djys-flx10.glb');const json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
 for(const name of ['wheelLeft','wheelRight','YS_canonical_Left','YS_canonical_Right'])assert.ok(json.nodes.some(n=>n.name===name || n.name===name.replaceAll('_',' ')),name);
});
test('event routes lead with the appropriate brand and accessible fallback stays visible',()=>{
 const header=readFileSync('app/components/SiteHeader.tsx','utf8');assert.match(header,/const isMIH/);assert.match(header,/Check your date/);assert.match(header,/mih-demo-logo-512\.webp/);
 const monogram=readFileSync('app/components/MonogramReveal.tsx','utf8');assert.match(monogram,/supportsWebGL/);assert.match(monogram,/data-ready/);
 const material=readFileSync('app/components/MonogramCanvas.tsx','utf8');assert.match(material,/useFrame/);assert.match(material,/#d8cdb7/);
 assert.ok(existsSync('public/fonts/demo/anton-latin.woff2'));
});
test('wedding film controls remain compact and media reveal cannot self-clip its observer',()=>{
 const css=readFileSync('app/mih-services-reviews.css','utf8');assert.match(css,/\.sl-night>\.scroll-video\{z-index:0\}/);assert.match(css,/top:auto;left:auto;right:calc/);assert.match(css,/width:auto;height:auto/);
 const reveal=readFileSync('app/demo-type-entrance.css','utf8');assert.match(reveal,/\.demo-reveal-media\{clip-path:none;opacity:0/);assert.match(reveal,/data-demo-inview=true.*opacity:1/);
});
test('service hero balances both brands and links every scene to its own route',()=>{
 for(const route of ['/sports','/weddings','/corporate-events','/live'])assert.ok(home.includes(`href:'${route}'`),route);
 assert.match(home,/href=\{currentFrame.href\}/);assert.match(home,/data-hero-scene/);assert.match(home,/mih-demo-logo-512\.webp/);assert.match(home,/weddings\/owner\/first-dance-brick-1280\.webp/);assert.doesNotMatch(home,/AI-generated wedding concept|generated-wedding/);assert.match(home,/redesign\/corporate-ces-wide-1280.webp/);
});
test('official videos remain click-to-load with external watch fallback and no forced autoplay',()=>{
 const source=readFileSync('app/components/OfficialVideoSelections.tsx','utf8');for(const id of ['SQJx8i9Y0SM','wGhA6IKZxg8','BppoPMhrifA'])assert.ok(source.includes(id));assert.match(source,/loaded.includes/);assert.match(source,/Watch on YouTube/);assert.doesNotMatch(source,/autoplay=1/);
});
test('narrow hero picker keeps usable nonshrinking targets above scene copy',()=>{
 const css=readFileSync('app/official-videos.css','utf8');
 assert.match(css,/top:92px;bottom:auto;left:22px;right:22px;width:auto/);
 assert.match(css,/flex:1 0 44px;width:auto;min-width:44px/);
 assert.match(css,/flex:0 0 44px;width:44px;height:44px/);
});

test('studio monogram preserves source geometry and uses bounded environment lighting',()=>{
 const canvas=readFileSync('app/components/MonogramCanvas.tsx','utf8');
 assert.match(canvas,/Environment resolution=\{128\} frames=\{1\}/);assert.match(canvas,/Lightformer/);assert.match(canvas,/Box3/);assert.doesNotMatch(canvas,/geometry\.(scale|rotate|translate)/);
});
