import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const component=readFileSync(new URL('../app/components/StudioHome.tsx', import.meta.url),'utf8');
const css=readFileSync(new URL('../app/components/studio-home-quiet.css', import.meta.url),'utf8');

test('gallery images are lazy, low-priority SSR markup with the existing Arena candidates',()=>{
  assert.doesNotMatch(component,/'use client'|useEffect\(|IntersectionObserver|<Image\b/);
  assert.match(component,/<img src=\{item\.image\}[^>]*srcSet=\{item\.srcSet\}[^>]*alt=\{item\.alt\} loading="lazy" decoding="async" fetchPriority="low"\s*\/>/);
  assert.match(component,/arena-jersey-768\.jpg 768w, \/media\/owner-selects\/arena-jersey\.jpeg 1290w/);
  assert.match(component,/<StudioScene\s+campaignPreview=\{process\.env\.VERCEL_ENV\s*===\s*['"]preview['"]\}\s*\/>/);
  assert.equal((component.match(/<StudioScene\b/g) ?? []).length, 1);
  assert.match(css,/\.st-experience-photo-deferred\s*\{[^}]*content-visibility:auto;/s);
  assert.doesNotMatch(css,/\.cn-|visibility:hidden|display:none/);
});
test('only the final booking section pairs the guarantee with the existing CTA',()=>{
  assert.match(component,/st-close-grid"><div className="st-close-booking"><Link className="st-button" href="\/booking">Check your date/);
  assert.match(component,/inquire\.<\/p><\/div><PrincipalGuarantee\/><\/div><\/section>/);
  assert.match(css,/st-close-grid\s*\{[^}]*grid-template-columns:minmax\(0,1fr\);/s);
  assert.match(css,/@media \(min-width:760px\)[^}]*grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\);/s);
});
