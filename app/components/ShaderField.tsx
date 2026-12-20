"use client";

import { useEffect, useRef } from "react";
import styles from "./ShaderField.module.css";

type Tone = "gold" | "violet" | "arena" | "paper";

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
uniform vec2 u_resolution;
uniform vec2 u_pointer;
uniform float u_time;
uniform float u_tone;
out vec4 frag;
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float grain = hash(uv * u_resolution + u_time * 12.0) - 0.5;
  vec2 light = mix(vec2(0.78, 0.22), u_pointer, 0.35);
  float bloom = smoothstep(0.62, 0.0, distance(uv, light));
  float sweep = 0.5 + 0.5 * sin((uv.x * 1.7 + uv.y * 0.4) - u_time * 0.18);
  vec3 gold = vec3(0.91, 0.74, 0.42);
  vec3 violet = vec3(0.62, 0.28, 0.78);
  vec3 arena = vec3(0.55, 0.72, 0.42);
  vec3 paper = vec3(0.72, 0.52, 0.28);
  vec3 tint = gold;
  if (u_tone > 2.5) tint = paper;
  else if (u_tone > 1.5) tint = arena;
  else if (u_tone > 0.5) tint = violet;
  float veil = 0.045 + bloom * 0.11 + sweep * 0.025;
  if (u_tone > 2.5) veil *= 0.45;
  float alpha = clamp(veil + grain * 0.035, 0.0, 0.22);
  frag = vec4(tint, alpha);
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

const toneValue: Record<Tone, number> = { gold: 0, violet: 1, arena: 2, paper: 3 };

export function ShaderField({ tone = "gold" }: { tone?: Tone }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    if (reduced.matches || saveData || new URLSearchParams(location.search).get("gl") === "off") {
      el.dataset.shader = "static";
      return;
    }
    const gl = el.getContext("webgl2", { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: "low-power" });
    if (!gl) { el.dataset.shader = "fallback"; return; }
    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    const vao = gl.createVertexArray();
    const release = () => {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      if (program) gl.deleteProgram(program);
      if (vao) gl.deleteVertexArray(vao);
    };
    if (!vertex || !fragment || !program || !vao) { release(); el.dataset.shader = "fallback"; return; }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { release(); el.dataset.shader = "fallback"; return; }
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const resolution = gl.getUniformLocation(program, "u_resolution");
    const pointer = gl.getUniformLocation(program, "u_pointer");
    const time = gl.getUniformLocation(program, "u_time");
    gl.uniform1f(gl.getUniformLocation(program, "u_tone"), toneValue[tone]);
    let frame = 0, began = 0, lastDraw = 0, slow = 0, stopped = false, visible = false;
    let x = 0.72, y = 0.28;
    const resize = () => {
      const ratio = Math.min(1, 900 / Math.max(el.clientWidth, 1));
      el.width = Math.max(1, Math.floor(el.clientWidth * ratio));
      el.height = Math.max(1, Math.floor(el.clientHeight * ratio));
      gl.viewport(0, 0, el.width, el.height);
      gl.uniform2f(resolution, el.width, el.height);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = el.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      y = Math.max(0, Math.min(1, 1 - (event.clientY - bounds.top) / bounds.height));
    };
    const stop = () => {
      stopped = true;
      cancelAnimationFrame(frame);
      el.dataset.shader = "fallback";
    };
    const draw = (now: number) => {
      if (stopped || !visible || document.hidden || reduced.matches) return;
      frame = requestAnimationFrame(draw);
      if (lastDraw && now - lastDraw < 40) return;
      if (!began) began = now;
      const dt = now - lastDraw;
      if (lastDraw) slow = dt > 120 ? slow + 1 : 0;
      if (slow >= 8) { stop(); return; }
      gl.uniform1f(time, (now - began) / 1000);
      gl.uniform2f(pointer, x, y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      lastDraw = now;
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      lastDraw = 0;
      slow = 0;
      if (stopped) return;
      if (reduced.matches) { el.dataset.shader = "static"; return; }
      el.dataset.shader = "webgl2";
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const observer = new IntersectionObserver(([entry]) => { visible = Boolean(entry?.isIntersecting); sync(); });
    const dimensions = new ResizeObserver(resize);
    const lost = (event: Event) => { event.preventDefault(); stop(); };
    dimensions.observe(el);
    observer.observe(el);
    resize();
    window.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    sync();
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      dimensions.disconnect();
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      el.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      release();
    };
  }, [tone]);
  return <canvas ref={ref} className={styles.veil} data-shader-veil="" data-shader="static" aria-hidden="true" />;
}
