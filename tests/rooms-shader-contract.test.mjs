import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [room,css,shader]=await Promise.all(
  ["rooms.tsx","rooms.module.css","room-shader.tsx"].map(path=>readFile(new URL("../app/preview/rooms/"+path,import.meta.url),"utf8"))
);

test("shader lives only inside the separate active-room gradient matte",()=>{
  assert.equal((room.match(/<RoomShader\b/g)||[]).length,1);
  assert.match(room,/<div className={styles\.shaderBand} data-shader-band="" aria-hidden="true">\s*{shaderActive && <RoomShader room={room\.id} enabled={playing}/);
  assert.match(room,/shaderActive={active===room\.id}/);
  assert.match(css,/\.shaderBand\{[^}]*height:var\(--shader-band-height\)[^}]*isolation:isolate[^}]*contain:strict[^}]*overflow:clip[^}]*linear-gradient/);
  assert.match(css,/\.viewport \.back,\.viewport \.shade,\.viewport \.subject\{clip-path:inset\(var\(--shader-band-height\) 0 0\)\}/);
  assert.doesNotMatch(css.match(/\.shader\{[^}]+\}/)?.[0]??'',/position:fixed|mix-blend-mode|filter:/);
});

test("shader opacity stays subtle and the CSS matte survives disabled WebGL",()=>{
  assert.match(shader,/color=vec4\(u_hue,fadeX\*fadeY\*sheen\*\.027\)/);
  assert.match(css,/\.shader\{[^}]+opacity:\.55/);
  assert.match(css,/\.shader:not\(\[data-shader=webgl2\]\)\{visibility:hidden\}/);
  assert.match(room,/playing={active===room\.id&&!paused&&!reduced}/);
  assert.match(shader,/canvas\.dataset\.shaderReason="frame-budget"/);
});
