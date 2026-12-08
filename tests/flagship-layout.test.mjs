import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css=readFileSync(new URL('../app/flagship-editorial.css',import.meta.url),'utf8');
function luminance(hex){
  const values=hex.match(/../g).map(pair=>Number.parseInt(pair,16)/255).map(value=>value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
  return values[0]*.2126+values[1]*.7152+values[2]*.0722;
}
function contrast(first,second){
  const values=[luminance(first),luminance(second)].sort((a,b)=>b-a);
  return (values[0]+.05)/(values[1]+.05);
}

test('actual approved palette clears the brief contrast targets',()=>{
  for(const hex of ['141310','1c1a17','f4f1ea','b8b3a8','57534a']) assert.match(css,new RegExp('#'+hex,'i'));
  assert.ok(contrast('141310','f4f1ea')>14);
  assert.ok(contrast('141310','b8b3a8')>=6.8);
  assert.ok(contrast('57534a','f4f1ea')>=5.7);
});

test('public editorial layer uses no gradients and only compositor-property transitions',()=>{
  assert.doesNotMatch(css,/(?:linear|radial|conic)-gradient\(/i);
  for(const declaration of css.matchAll(/transition(?:-property)?:([^;{}]+)/g)){
    assert.doesNotMatch(declaration[1],/\b(?:height|top|filter|box-shadow|all)\b/);
  }
  assert.match(css,/@media\s*\(prefers-reduced-motion:reduce\)/);
});

test('reserves the corporate card and archive frame grid',()=>{
  assert.match(css,/\.st-experience-3 \.st-experience-photo\s*\{[^}]+aspect-ratio:4\/5;[^}]+min-height:260px/s);
  assert.match(css,/min-width:640px[^}]+aspect-ratio:16\/10;/s);
  assert.match(css,/\.ys-official-player\s*\{[^}]+aspect-ratio:16\/9/);
});
