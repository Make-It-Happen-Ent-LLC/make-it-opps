"use client";
import {useEffect,useRef} from "react";
export const shaderProfiles={
 arena:{hue:[.36,.81,1],mode:0},
 weddings:{hue:[1,.83,.55],mode:1},
 live:{hue:[.65,1,.35],mode:2},
 corporate:{hue:[1,.59,.24],mode:3},
} as const;
export type ShaderRoom=keyof typeof shaderProfiles;
const VERTEX=`#version 300 es
void main(){vec2 uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const FRAGMENT=`#version 300 es
precision mediump float;
uniform vec2 u_size;
uniform vec3 u_hue;
uniform float u_time;
uniform float u_mode;
out vec4 color;
void main(){
 vec2 p=gl_FragCoord.xy/u_size;
 vec2 r=p-vec2(.75,.43);
 float right=smoothstep(.40,.78,p.x)*(1.-smoothstep(.84,1.,p.y));
 float drifting=.5+.5*sin(u_time*.47);
 float light=0.;
 if(u_mode<.5){
   light=(1.-smoothstep(.12,.64,length(r*vec2(1.,1.4))))*(.23+drifting*.22);
   light+=.17*pow(.5+.5*sin(27.*length(r)-u_time*.9),15.);
 }else if(u_mode<1.5){
   light=.52*exp(-19.*pow(length(r*vec2(1.,.73))-.25-drifting*.013,2.));
 }else if(u_mode<2.5){
   light=.62*pow(.5+.5*sin(p.x*31.+p.y*11.-u_time*1.8),7.)*smoothstep(.18,.45,p.y);
 }else{
   light=.48*pow(.5+.5*sin(15.*p.x-6.*p.y-u_time*.57),11.);
 }
 color=vec4(u_hue,max(0.,light)*right*.19);
}`;

function compile(gl:WebGL2RenderingContext,type:number,src:string){
 const shader=gl.createShader(type);
 if(!shader) return null;
 gl.shaderSource(shader,src);gl.compileShader(shader);
 if(gl.getShaderParameter(shader,gl.COMPILE_STATUS))return shader;
 gl.deleteShader(shader);return null;
}
const PROFILE_WAIT=1000/30, SAMPLE_COUNT=48, MAX_PIXELS=540000, FRAME_BUDGET=85;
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
  const size=gl.getUniformLocation(program,"u_size"),time=gl.getUniformLocation(program,"u_time"),hue=gl.getUniformLocation(program,"u_hue"),mode=gl.getUniformLocation(program,"u_mode");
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
   gl.uniform1f(time,(t-began)/1000);gl.uniform1f(mode,p.mode);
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
