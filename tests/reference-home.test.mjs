import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { transpileModule, ModuleKind, JsxEmit } from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const read=path=>readFileSync(path,'utf8');
const home=read('app/components/MIHReferenceHome.tsx');
const css=read('app/mih-reference.css');
const formSource=read('app/components/AvailabilityForm.tsx');
const require=createRequire(import.meta.url);
function renderForm(presentation){
 const code=transpileModule(formSource,{compilerOptions:{module:ModuleKind.CommonJS,jsx:JsxEmit.ReactJSX}}).outputText;
 const compiled={exports:{}};
 const load=name=>name==='./ConversionEvents'?{trackConversion(){}}:require(name);
 runInNewContext(`(function(require,module,exports){${code}\n})`,{})(load,compiled,compiled.exports);
 return renderToStaticMarkup(React.createElement(compiled.exports.AvailabilityForm,{presentation}));
}

test('active studio home keeps the full public journey and its archived predecessors',()=>{
 const entry=read('app/page.tsx'),studio=read('app/components/StudioHome.tsx');
 assert.match(entry,/<StudioHome/);assert.match(entry,/public-site studio-site/);
 for(const component of ['StudioScene','ArtistWorld','StudioBookingClose','SiteHeader','SiteFooter'])assert.ok(studio.includes(component),component);
 for(const route of ['/sports','/weddings','/live','/corporate-events','/booking?event=private'])assert.ok(studio.includes(route),route);
 assert.ok(existsSync('app/components/NomaJourney.tsx'));
 assert.ok(existsSync('app/components/MIHReferenceHome.tsx'));
});

test('reference motion remains controllable and static fallbacks preserve meaning',()=>{
 for(const token of ['prefers-reduced-motion','saveData','IntersectionObserver','document.hidden','Pause hero motion','Turn arena film sound off','Pause moving text','Pause review rotation','dj-ys-arena-captions.vtt'])assert.ok(home.includes(token),token);
 assert.match(home,/muted=\{muted\}/);
 assert.match(home,/useState\(true\)/);
 assert.match(css,/@media \(prefers-reduced-motion:reduce\)/);
 assert.match(css,/\.mh-decks-detail \{ display: none; \}/);
 assert.match(css,/\.mh-reel-wide video \{ aspect-ratio: 16\/9; \}/);
 assert.match(css,/\.mh-reel-tall video \{ aspect-ratio: 9\/16; \}/);
 assert.match(home,/!section.contains\(document.activeElement\)/);
 assert.match(home,/!section.matches\(':hover'\)/);
});

test('reference assets retain verified source bytes and review-only status',()=>{
 const manifest=JSON.parse(read('docs/MIH_REFERENCE_PROVENANCE.json'));
 assert.equal(manifest.reviewOnly,true);assert.equal(manifest.publicLaunchApproved,false);
 for(const asset of manifest.assets){
  assert.match(asset.sourceUrl,/^https:\/\/make-it-happen-entertainment.modulify.website\/(images|brand)\//);
  assert.equal(createHash('sha256').update(readFileSync(asset.path)).digest('hex'),asset.sha256);
 }
});

test('active shared menu has state, keyboard containment, Escape and scroll restoration',()=>{
 const header=read('app/components/SiteHeader.tsx');
 for(const token of ['aria-controls="nm-nav"','aria-expanded={open}',"event.key === 'Escape'","event.key!=='Tab'","document.body.style.overflow='hidden'",'document.body.style.overflow=previous','toggleRef.current?.focus()','aria-label="Primary"'])assert.ok(header.includes(token),token);
 assert.match(read('app/studio.css'),/nm-nav.is-open/);
});

test('continuous inquiry renders all essential fields and the same consent boundary without hidden steps',()=>{
 const html=renderForm('continuous');
 assert.equal((html.match(/<form\b/g)||[]).length,1);
 assert.match(html,/class="mh-inquiry-form"/);
 assert.doesNotMatch(html,/booking-progress|data-form-step=/);
 for(const name of ['firstName','lastName','email','phone','eventDate','eventType','city','venue','guestCount','budgetRange','details','company','role','referralSource','consent','website'])assert.ok(html.includes(`name="${name}"`),name);
 for(const name of ['firstName','email','eventType','consent'])assert.match(html,new RegExp(`<input[^>]*required=""[^>]*name="${name}"|<input[^>]*name="${name}"[^>]*required=""`),name);
 assert.match(html,/href="\/privacy"/);
 assert.match(html,/Send inquiry/);
});

test('dedicated booking keeps the guided default and both layouts share one submission implementation',()=>{
 const html=renderForm(undefined);
 assert.match(html,/booking-progress/);
 assert.match(html,/data-form-step="0"/);
 assert.match(html,/Continue/);
 assert.equal((formSource.match(/fetch\('\/api\/inquiries'/g)||[]).length,1);
 assert.match(formSource,/presentation === 'guided' && step < 2/);
 for(const token of ['submissionKeyRef','sendingRef','AbortController','consent: data.get','Your details are still here','controller.signal.aborted'])assert.ok(formSource.includes(token),token);
 assert.match(formSource,/alert\?\.focus\(\{ preventScroll: true \}\)/);
 assert.match(formSource,/alert\?\.scrollIntoView\(\{ block: 'nearest', behavior: 'auto' \}\)/);
 assert.ok(formSource.includes("invalid.closest<HTMLElement>('label')"));
 assert.ok(formSource.includes('alert?.getBoundingClientRect().height'));
 assert.ok(formSource.includes('target.style.scrollMarginTop'));
});


test('active scenes preserve manual motion intent and footer social destinations are labeled',()=>{
 const scene=read('app/components/StudioScene.tsx'),footer=read('app/components/SiteFooter.tsx');
 for(const token of ['setPaused(true)','document.hidden','prefers-reduced-motion','saveData','cycle.current?.paused(stopped)','inert={scene!==index}'])assert.ok(scene.includes(token),token);
 assert.match(scene,/aria-pressed=\{scene===index\}/);
 for(const name of ['Instagram','TikTok','YouTube','Facebook'])assert.ok(footer.includes(name),name);
 assert.match(footer,/rel="noopener noreferrer"/);
 const fonts=JSON.parse(read('docs/MIH_REFERENCE_PROVENANCE.json')).supportingFonts;
 for(const font of fonts){assert.ok(existsSync(font.license));assert.equal(createHash('sha256').update(readFileSync(font.path)).digest('hex'),font.sha256)}
});
