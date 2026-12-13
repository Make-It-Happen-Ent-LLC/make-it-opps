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
 const load=name=>name==='./ConversionEvents'?{trackConversion(){}}:name==='./BookingDecisionAssist'?{BookingDecisionAssist:()=>null}:require(name);
 runInNewContext(`(function(require,module,exports){${code}\n})`,{})(load,compiled,compiled.exports);
 return renderToStaticMarkup(React.createElement(compiled.exports.AvailabilityForm,{presentation}));
}

test('selected reference replaces homepage composition while keeping its archived predecessor',()=>{
 assert.match(read('app/page.tsx'),/<MIHReferenceHome/);
 assert.match(read('app/page.tsx'),/public-site mih-standard/);
 assert.ok(existsSync('app/components/NomaJourney.tsx'));
 for(const token of ['mh-hero-title','<DjysExperienceIndex />','Home of DJ YS','mh-intro','mh-tickers','mh-about-title','mh-reel-grid','mh-mission','mh-review-copy','mh-contact-title','mh-footer-title'])assert.ok(home.includes(token),token);
 assert.doesNotMatch(home,/nm-frame-picker|nm-process-panels|nm-faq|100\+|Barack Obama/);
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

test('shared public menu has explicit state, keyboard containment, Escape and scroll restoration',()=>{
 const header=read('app/components/SiteHeader.tsx');
 assert.ok(home.includes('<SiteHeader />'),'homepage uses the shared public header');
 for(const token of ['aria-expanded={open}',"event.key === 'Escape'","event.key!=='Tab'","document.body.style.overflow='hidden'",'document.body.style.overflow=previous','toggleRef.current?.focus()','aria-label="Primary"'])assert.ok(header.includes(token),token);
 assert.match(read('app/public-header.css'),/\.nm-header \.nm-nav\.is-open/);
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


test('review corrections preserve manual motion intent, clear caption presentation and visible social roles',()=>{
 assert.match(home,/catch\(\(\)=>setPaused\(true\)\)/);
 assert.match(home,/!prefersStatic&&<button type="button" className="mh-ticker-control/);
 assert.match(home,/<HeroScenePicker active=\{scene\.id\} onPick=\{chooseScene\} \/>/);
 assert.match(home,/setMuted\(!muted\);setRequested\(true\);if/);
 assert.match(home,/href="#hero"/);
 assert.match(home,/id="hero" tabIndex=\{-1\}/);
 assert.match(home,/aria-controls="mh-hero-captions"/);
 assert.match(home,/id="mh-hero-captions" className="mh-hero-captions" hidden=\{!captions/);
 assert.doesNotMatch(home,/src="\/media\/dj-ys-arena-captions.vtt"[^>]*default/);
 assert.match(css,/grid-template-columns: 44px minmax\(0,1fr\) 44px 44px/);
 assert.match(home,/school dances and proms/);
 assert.match(home,/className="mh-social-name"/);
 assert.match(css,/\.mh-mission-statement, \.mih-standard \.mh-review-quote \{ font-style: normal/);
 const fonts=JSON.parse(read('docs/MIH_REFERENCE_PROVENANCE.json')).supportingFonts;
 for(const font of fonts){assert.ok(existsSync(font.license));assert.equal(createHash('sha256').update(readFileSync(font.path)).digest('hex'),font.sha256)}
});
