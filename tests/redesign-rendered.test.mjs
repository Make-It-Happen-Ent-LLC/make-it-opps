import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
const {default:worker}=await import('../dist/server/index.js');
const fetchPage=async(path)=>{const response=await worker.fetch(new Request(`http://localhost${path}`,{headers:{accept:'text/html'}}),{ASSETS:{fetch:async()=>new Response('Not found',{status:404})}},{waitUntil(){},passThroughOnException(){}});return{status:response.status,html:await response.text()}};
const routes=['/','/weddings','/weddings/planning-process','/weddings/planners-and-venues','/corporate-events','/sports','/live','/live-music','/music','/media','/about','/press','/contact','/booking','/privacy','/terms','/accessibility'];
for(const route of routes)test(`refined ${route} preserves one H1, a complete footer, canonical and existing image assets`,async()=>{const{status,html}=await fetchPage(route);assert.equal(status,200);assert.equal((html.match(/<h1\b/g)||[]).length,1);assert.match(html,/public-site/);assert.match(html,/aria-label="Primary"/);assert.match(html,/class="(?:mh-footer|nm-footer|site-footer)"/);const canonical=route==='/booking'?'/contact':route;assert.ok(html.includes(`https://dj-ys-official.mplsjohnnycage.chatgpt.site${canonical}`));assert.doesNotMatch(html,/Barack Obama|100\+ corporate|✳|A useful press page should/);for(const [,src]of html.matchAll(/<img[^>]*\bsrc="(\/[^"?]+)"/g)){assert.ok(existsSync('public'+src),`${route}: ${src}`)}});
test('music renders actual click-to-load mix before its contextual manifesto',async()=>{const{html}=await fetchPage('/music');assert.match(html,/I just wanna SHUFFLE/);assert.ok(html.indexOf('ys-official-player')<html.indexOf('px-manifesto'));assert.equal((html.match(/>In the mix\.<\//g)||[]).length,1)});
for(const [query,event]of Object.entries({wedding:'Wedding',corporate:'Corporate event',sports:'Sports / Arena',artist:'Artist / Live Performance',nightlife:'Nightlife / Club'}))test(`${query} inquiry links carry the right selected service through SSR`,async()=>{const{html}=await fetchPage(`/booking?event=${query}`);const inputs=[...html.matchAll(/<input\b[^>]*>/g)].map(m=>m[0]);assert.ok(inputs.some(input=>input.includes(`value="${event}"`)&&input.includes('checked')),event)});
test('unknown public route returns a recoverable 404 without a fake content page',async()=>{const{status,html}=await fetchPage('/not-a-real-djys-route');assert.equal(status,404);assert.match(html,/That page isn/);assert.match(html,/Return home/)});

test('press renders one source-context section after its biography',async()=>{const{html}=await fetchPage('/press');assert.equal((html.match(/id="published-credentials-title"/g)||[]).length,1);assert.ok(html.indexOf('Short biography')<html.indexOf('published-credentials-title'));});

test('reference homepage renders its complete MIH journey, native media and continuous inquiry',async()=>{
 const{html}=await fetchPage('/');
 for(const id of ['hero','intro','about','services','reels','mission','reviews','contact','availability'])assert.ok(html.includes(`id="${id}"`),id);
 assert.match(html,/aria-label="Make It Happen Entertainment"/);
 assert.match(html,/Home of DJ YS/);
 assert.equal((html.match(/class="mh-service-row"/g)||[]).length,6);
 assert.doesNotMatch(html,/nm-frame-picker|nm-process-panels|nm-faq|booking-progress/);
 assert.equal((html.match(/<video[^>]*controls=""/g)||[]).length,2);
 assert.match(html,/dj-ys-arena-captions.vtt/);
 assert.match(html,/class="mh-inquiry-form"/);
 assert.match(html,/<input(?=[^>]*name="consent")(?=[^>]*required="")[^>]*>/);
 assert.match(html,/href="\/privacy"/);
 for(const route of ['/sports','/weddings','/corporate-events','/live','/live-music','/music','/media','/about','/booking'])assert.ok(html.includes(`href="${route}"`),route);
});
