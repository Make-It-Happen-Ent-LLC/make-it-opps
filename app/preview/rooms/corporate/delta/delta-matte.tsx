"use client";

import { useEffect, useRef } from "react";
import { deltaSpec } from "./delta-spec";

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;
const FRAGMENT = `#version 300 es
precision mediump float;
uniform vec2 u_resolution;
uniform vec4 u_cursor;
uniform vec2 u_sun;
uniform vec2 u_style;
uniform vec3 u_palette[4];
uniform float u_time;
out vec4 frag;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float simplexCorner(vec2 node, vec2 d) {
  float a = 6.2831853*hash(node);
  float w = max(.5-dot(d,d), 0.0);
  return w*w*w*w*dot(vec2(cos(a), sin(a)),d);
}
float noise(vec2 p) {
  const float F = .3660254038, G = .2113248654;
  vec2 cell = floor(p + (p.x+p.y)*F);
  vec2 a = p - cell + (cell.x+cell.y)*G;
  vec2 step2 = a.x > a.y ? vec2(1.0,0.0) : vec2(0.0,1.0);
  float n = simplexCorner(cell,a) +
    simplexCorner(cell+step2,a-step2+G) +
    simplexCorner(cell+vec2(1.0),a-1.0+2.0*G);
  return clamp(.5 + 32.0*n, 0.0, 1.0);
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  uv.y = 1.0 - uv.y;
  float n = noise(uv*u_style.y + vec2(-u_time*u_style.x*.12, 0.0));
  float near = length((uv-u_cursor.xy)*vec2(1.0, .17));
  float power = clamp(length(u_cursor.zw), 0.0, 1.0);
  float ripple = sin(near*22.0 - u_time*2.6)*power*exp(-near*8.5)*0.08;
  float t = clamp(uv.x+n*.18+ripple, 0.0, 1.0);
  vec3 base = mix(u_palette[1], u_palette[2], t);
  vec3 detail = mix(base, u_palette[3], smoothstep(.53,.98,t)*.52);
  float sunlight = 1.0-smoothstep(.03,.33,length((uv-u_sun)*vec2(1.0,.21)));
  vec3 col = mix(detail, u_palette[0], sunlight*.72);
  float edge = smoothstep(.03,.13,uv.x)*(1.0-smoothstep(.88,.98,uv.x));
  frag = vec4(col, edge*(.045+.065*sunlight+.02*n));
}`;

function compile(gl: WebGL2RenderingContext, kind: number, source: string) {
  const item = gl.createShader(kind);
  if (!item) return null;
  gl.shaderSource(item, source);
  gl.compileShader(item);
  if (gl.getShaderParameter(item, gl.COMPILE_STATUS)) return item;
  gl.deleteShader(item);
  return null;
}

export function DeltaMatte({ scope }: { scope: React.RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const track = scope.current;
    if (!el || !track) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || new URLSearchParams(location.search).get("gl") === "off") {
      el.dataset.mode = "static";
      return;
    }
    const gl = el.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl) { el.dataset.mode = "fallback"; return; }
    const v = compile(gl, gl.VERTEX_SHADER, VERTEX), f = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram(), vao = gl.createVertexArray();
    const release = () => {
      if (v) gl.deleteShader(v);
      if (f) gl.deleteShader(f);
      if (program) gl.deleteProgram(program);
      if (vao) gl.deleteVertexArray(vao);
    };
    if (!v || !f || !program || !vao) { release(); el.dataset.mode = "fallback"; return; }
    gl.attachShader(program, v); gl.attachShader(program, f); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { release(); el.dataset.mode = "fallback"; return; }
    gl.useProgram(program); gl.bindVertexArray(vao);
    const resolution = gl.getUniformLocation(program, "u_resolution");
    const cursor = gl.getUniformLocation(program, "u_cursor");
    const time = gl.getUniformLocation(program, "u_time");
    const p = deltaSpec.shader.palette.flatMap(hex => [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255));
    gl.uniform3fv(gl.getUniformLocation(program, "u_palette[0]"), p);
    gl.uniform2f(gl.getUniformLocation(program, "u_sun"), ...deltaSpec.shader.sun);
    gl.uniform2f(gl.getUniformLocation(program, "u_style"), deltaSpec.shader.flowSpeed, deltaSpec.shader.noiseScale);
    let frame = 0, began = 0, lastDraw = 0, lastMove = 0, x = .31, y = .3, dx = 0, dy = 0;
    let stopped = false, visible = false, slow = 0;
    const resize = () => {
      const ratio = Math.min(1, 960 / Math.max(el.clientWidth, 1));
      el.width = Math.max(1, Math.floor(el.clientWidth*ratio)); el.height = Math.max(1, Math.floor(el.clientHeight*ratio));
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(resolution, el.width, el.height);
    };
    const mouse = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const bounds = track.getBoundingClientRect();
      const sx = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
      const sy = Math.max(0, Math.min(1, (e.clientY - Math.max(0,bounds.top)) / Math.min(bounds.height, innerHeight)));
      const t = performance.now(), dt = Math.max(20,t-lastMove);
      dx = Math.max(-.55, Math.min(.55,(sx-x)*150/dt)); dy = Math.max(-.55, Math.min(.55,(sy-y)*150/dt));
      x = sx; y = sy; lastMove = t;
    };
    const stopPermanently = () => {
      stopped = true; cancelAnimationFrame(frame); el.dataset.mode = "fallback";
    };
    const draw = (t: number) => {
      if (stopped || !visible || document.hidden || reduced.matches) return;
      frame = requestAnimationFrame(draw);
      if (lastDraw && t-lastDraw < 39) return;
      if (!began) began = t;
      const dt = t-lastDraw;
      if (lastDraw) slow = dt > 115 ? slow+1 : 0;
      if (slow >= 8) { stopPermanently(); return; }
      gl.uniform1f(time, (t-began)/1000);
      dx *= .81; dy *= .81;
      gl.uniform4f(cursor, x, y, dx, dy);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      lastDraw = t;
    };
    const sync = () => {
      cancelAnimationFrame(frame); lastDraw = 0; slow = 0;
      if (stopped) return;
      if (reduced.matches) { el.dataset.mode = "static"; return; }
      el.dataset.mode = "webgl2";
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([event]) => { visible = event.isIntersecting; sync(); });
    const dimensions = new ResizeObserver(resize);
    const lost = (event: Event) => { event.preventDefault(); stopPermanently(); };
    dimensions.observe(el); observer.observe(el); resize();
    track.addEventListener("pointermove", mouse, { passive: true });
    el.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    sync();
    return () => {
      stopped = true; cancelAnimationFrame(frame); dimensions.disconnect(); observer.disconnect();
      track.removeEventListener("pointermove", mouse); el.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", sync); reduced.removeEventListener("change", sync);
      release();
    };
  }, [scope]);
  return <canvas ref={ref} data-delta-shader="" data-mode="static" aria-hidden="true" />;
}
