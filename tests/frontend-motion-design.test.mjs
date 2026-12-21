import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');

test('public shader veil keeps motion, data-saving, and WebGL fallbacks', () => {
  const shader = read('app/components/ShaderField.tsx');
  assert.match(shader, /prefers-reduced-motion: reduce/);
  assert.match(shader, /saveData/);
  assert.match(shader, /get\("gl"\) === "off"/);
  assert.match(shader, /webglcontextlost/);
  assert.match(shader, /data-shader-veil/);
  assert.match(read('app/components/ShaderField.module.css'), /prefers-reduced-motion: reduce/);
});

test('homepage layers the supplied event photos and keeps the cinema anchors', () => {
  const home = read('app/components/CinemaHome.tsx');
  assert.match(home, /id="experiences"/);
  assert.match(home, /ShaderField/);
  assert.match(home, /gsap/);
  assert.match(home, /prefers-reduced-motion: no-preference/);
  assert.match(home, /\/media\/upgrade\/arena-logo\.webp/);
  assert.match(home, /\/media\/upgrade\/mic-cutout\.webp/);
  assert.match(home, /\/media\/upgrade\/booth-plate\.webp/);
  assert.match(home, /\/media\/upgrade\/redbull-jeep\.webp/);
  for (const file of ['arena-logo.webp', 'mic-cutout.webp', 'booth-plate.webp', 'redbull-jeep.webp', 'deck-stage.webp', 'led-wall.webp', 'mic-composite.webp']) {
    assert.ok(existsSync(`public/media/upgrade/${file}`), file);
  }
});
