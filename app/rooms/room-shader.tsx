"use client";
import {useEffect,useRef} from "react";
export const shaderProfiles={
 arena:{hue:[.67,.75,.85],offset:0},
 weddings:{hue:[.95,.88,.76],offset:.37},
 live:{hue:[.73,.67,.83],offset:.62},
 corporate:{hue:[.68,.78,.75],offset:.81},
} as const;
export type ShaderRoom=keyof typeof shaderProfiles;
const VERTEX=`#version 300 es
void main(){vec2 uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const FRAGMENT=`#version 300 es
precision mediump float;
uniform vec2 u_size;
uniform vec3 u_hue;
uniform float u_time;
uniform float u_offset;
out vec4 color;
void main(){
 vec2 p=gl_FragCoord.xy/u_size;
 float fadeX=smoothstep(.12,.30,p.x)*(1.-smoothstep(.76,.92,p.x));
 float fadeY=smoothstep(.07,.34,p.y)*(1.-smoothstep(.66,.93,p.y));
 float center=.52+.13*sin(u_time*.24+u_offset);
 float sheen=1.-smoothstep(.015,.30,abs(p.x-center));
 color=vec4(u_hue,fadeX*fadeY*sheen*.027);
}`;

function compile(gl:WebGL2RenderingContext,type:number,src:string){
 const shader=gl.createShader(type);
 if(!shader) return null;
 gl.shaderSource(shader,src);gl.compileShader(shader);
 if(gl.getShaderParameter(shader,gl.COMPILE_STATUS))return shader;
 gl.deleteShader(shader);return null;
}
const PROFILE_WAIT=1000/24, SAMPLE_COUNT=48, MAX_PIXELS=24000, FRAME_BUDGET=110;
export function RoomShader({room,enabled,className}:{room:ShaderRoom;enabled:boolean;className:string}){
 const ref=useRef<HTMLCanvasElement>(null);
 const roomRef=useRef(room);
 useEffect(()=>{roomRef.current=room;},[room]);
 useEffect(()=>{
  const canvas=ref.current;
  if(!canvas)return;
  canvas.dataset.shader="off";
  canvas.dataset.shaderMode="";
  canvas.dataset.frameSample="";
  canvas.dataset.drawCpuMedian="";
  canvas.dataset.frameP95="";
  canvas.dataset.shaderReason="";
  if(!enabled){canvas.dataset.shader="motion-off";return;}
  // Query control has only one job: exercising no-WebGL fallback without browser flags.
  if(new URLSearchParams(window.location.search).get("gl")==="off"){canvas.dataset.shader="fallback";return;}
  const gl=canvas.getContext("webgl2",{alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,powerPreference:"low-power"});
  if(!gl){canvas.dataset.shader="fallback";return;}
  let frame=0,last=0,began=0,finished=false,contextLost=false,underBudget=true,slowConsecutive=0;
  const cpu:number[]=[],intervals:number[]=[];
  const program=gl.createProgram();
  const v=compile(gl,gl.VERTEX_SHADER,VERTEX),f=compile(gl,gl.FRAGMENT_SHADER,FRAGMENT);
  const vao=gl.createVertexArray();
  const free=()=>{if(v)gl.deleteShader(v);if(f)gl.deleteShader(f);if(vao)gl.deleteVertexArray(vao);if(program)gl.deleteProgram(program);};
  if(!program||!v||!f||!vao){free();canvas.dataset.shader="fallback";return;}
  gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){free();canvas.dataset.shader="fallback";return;}
  gl.useProgram(program);gl.bindVertexArray(vao);
  const size=gl.getUniformLocation(program,"u_size"),time=gl.getUniformLocation(program,"u_time"),hue=gl.getUniformLocation(program,"u_hue"),offset=gl.getUniformLocation(program,"u_offset");
  function resize(){
   if(!canvas||!gl||contextLost)return;
   const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
   const scale=Math.min(1,Math.sqrt(MAX_PIXELS/(w*h)));
   canvas.width=Math.max(1,Math.floor(w*scale));canvas.height=Math.max(1,Math.floor(h*scale));
   gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(size,canvas.width,canvas.height);
  }
  function draw(t:number){
   if(!canvas||!gl||finished||contextLost||!underBudget||document.hidden)return;
   frame=window.requestAnimationFrame(draw);
   if(last&&t-last<PROFILE_WAIT-2)return;
   if(!began)began=t;
   const start=performance.now(),p=shaderProfiles[roomRef.current];
   gl.uniform1f(time,(t-began)/1000);gl.uniform1f(offset,p.offset);
   gl.uniform3f(hue,p.hue[0],p.hue[1],p.hue[2]);gl.drawArrays(gl.TRIANGLES,0,3);
   if(canvas.dataset.shaderMode!==roomRef.current)canvas.dataset.shaderMode=roomRef.current;
   if(last&&cpu.length<SAMPLE_COUNT){
    cpu.push(performance.now()-start);intervals.push(t-last);
    if(cpu.length===SAMPLE_COUNT){
     const sorted=cpu.slice().sort((a,b)=>a-b),d=intervals.slice().sort((a,b)=>a-b);
     canvas.dataset.frameSample=String(cpu.length);
     canvas.dataset.drawCpuMedian=sorted[Math.floor(sorted.length/2)].toFixed(2);
     canvas.dataset.frameP95=d[Math.floor((d.length-1)*.95)].toFixed(1);
    }
   }
   slowConsecutive=last&&t-last>FRAME_BUDGET?slowConsecutive+1:0;
   if(slowConsecutive>=8){underBudget=false;window.cancelAnimationFrame(frame);canvas.dataset.shader="fallback";canvas.dataset.shaderReason="frame-budget";}
   last=t;
  }
  canvas.dataset.shader="webgl2";
  const lost=(event:Event)=>{event.preventDefault();contextLost=true;window.cancelAnimationFrame(frame);canvas.dataset.shader="fallback";};
  const visibility=()=>{window.cancelAnimationFrame(frame);last=0;slowConsecutive=0;if(!document.hidden&&!contextLost&&underBudget)frame=window.requestAnimationFrame(draw);};
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  canvas.addEventListener("webglcontextlost",lost);
  document.addEventListener("visibilitychange",visibility);
  resize();frame=window.requestAnimationFrame(draw);
  return ()=>{finished=true;window.cancelAnimationFrame(frame);resizeObserver.disconnect();canvas.removeEventListener("webglcontextlost",lost);document.removeEventListener("visibilitychange",visibility);free();};
 },[enabled]);
 return <canvas ref={ref} className={className} aria-hidden="true" data-room-shader="" />;
}
