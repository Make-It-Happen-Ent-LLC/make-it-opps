'use client';

import { useEffect, useRef } from 'react';

const FOILS = {
  wedding: { amber: [1, .55, .28], cool: [.76, .62, .43], offset: .93, pattern: 0 },
  corporate: { amber: [1, .58, .36], cool: [.32, .64, .69], offset: .90, pattern: 1 },
  sports: { amber: [.66, .84, .94], cool: [.43, .73, 1], offset: .94, pattern: 2 },
  live: { amber: [1, .43, .14], cool: [.51, .64, 1], offset: .08, pattern: 0 },
  music: { amber: [1, .45, .35], cool: [.77, .47, .57], offset: .12, pattern: 2 },
  about: { amber: [.92, .62, .32], cool: [.61, .54, .48], offset: .07, pattern: 1 },
};

const FRAG=`
precision mediump float;
uniform vec2 res;
uniform vec3 amber;
uniform vec3 cool;
uniform float t, edge, kind;
void main(){
  vec2 v=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y);
  float x=abs(v.x-edge), fade=clamp(1.-x*6.,0.,1.);
  float phase=min(t,1.);
  float rib=pow(.5+.5*cos(x*530.+sin(v.y*6.+phase*1.5)*2.),10.);
  float cut=exp(-abs(v.y-.28+x*1.1-phase*.14)*83.);
  float ring=exp(-abs(length((v-vec2(edge,.52))*vec2(res.x/res.y,1.))-.26-phase*.02)*120.);
  float selected=kind<.5?rib:(kind<1.5?cut:ring);
  float a=fade*exp(-abs(v.y-.35)*2.4)*(.12*selected+.06*cut);
  float b=fade*ring*.095;
  float opacity=clamp(a+b,0.,.28);
  gl_FragColor=vec4((amber*a+cool*b)/max(opacity,.001),opacity);
}`;

export function CampaignOptics({ variant }: { variant: keyof typeof FOILS }) {
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;
    if(!canvas)return;
    const host=canvas.parentElement;
    if(!host)return;
    const pref=matchMedia('(prefers-reduced-motion: reduce)');
    const network=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
    if(pref.matches||network?.saveData)return;
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});
    if(!gl)return;
    const compile=(type:number,src:string)=>{
      const shader=gl.createShader(type);
      if(!shader)return null;
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null}
      return shader;
    };
    const vert=compile(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}');
    const frag=compile(gl.FRAGMENT_SHADER,FRAG);
    const program=gl.createProgram();
    const vertices=gl.createBuffer();
    if(!vert||!frag||!program||!vertices){
      if(vert)gl.deleteShader(vert);if(frag)gl.deleteShader(frag);
      if(program)gl.deleteProgram(program);if(vertices)gl.deleteBuffer(vertices);return;
    }
    gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);gl.deleteShader(vert);gl.deleteShader(frag);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteBuffer(vertices);gl.deleteProgram(program);return}
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const point=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
    const uniform=Object.fromEntries(['res','amber','cool','t','edge','kind'].map(key=>[key,gl.getUniformLocation(program,key)]));
    const {amber,cool,offset,pattern}=FOILS[variant];
    gl.uniform3fv(uniform.amber,amber);gl.uniform3fv(uniform.cool,cool);gl.uniform1f(uniform.edge,offset);gl.uniform1f(uniform.kind,pattern);
    let raf=0,start=0,last=0,elapsed=0,seen=false,lost=false;
    const blocked=()=>lost||document.hidden||pref.matches||Boolean(host.querySelector('.hero-booking[data-open="true"]'));
    function measure(){
      const scale=Math.min(devicePixelRatio,1,760/Math.max(1,host!.clientWidth),520/Math.max(1,host!.clientHeight));
      canvas!.width=Math.max(1,Math.round(host!.clientWidth*scale));
      canvas!.height=Math.max(1,Math.round(host!.clientHeight*scale));
    }
    function draw(){
      if(blocked())return;
      gl!.viewport(0,0,canvas!.width,canvas!.height);
      gl!.uniform2f(uniform.res,canvas!.width,canvas!.height);gl!.uniform1f(uniform.t,elapsed);
      gl!.drawArrays(gl!.TRIANGLES,0,3);
    }
    function frame(ts:number){
      raf=0;
      if(!seen||blocked())return;
      if(!start)start=ts-elapsed*1000;
      elapsed=Math.min(1.12,(ts-start)/1000);
      if(ts-last>=42||elapsed>=1.12){draw();last=ts}
      if(elapsed<1.12)raf=requestAnimationFrame(frame);
    }
    function refresh(){
      if(raf)cancelAnimationFrame(raf);
      raf=0;start=0;
      if(seen&&!blocked()){draw();if(elapsed<1.12)raf=requestAnimationFrame(frame)}
    }
    const size=new ResizeObserver(()=>{measure();refresh()});size.observe(host);
    const near=new IntersectionObserver(entries=>{seen=entries.some(e=>e.isIntersecting);refresh()});near.observe(host);
    const changes=new MutationObserver(mutations=>{if(mutations.some(m=>m.attributeName==='data-open'||m.type==='childList'))refresh()});
    changes.observe(host,{subtree:true,childList:true,attributes:true,attributeFilter:['data-open']});
    const onLost=()=>{lost=true;canvas.hidden=true;refresh()};
    canvas.addEventListener('webglcontextlost',onLost);
    pref.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);
    measure();canvas.dataset.gpu='webgl';
    return ()=>{if(raf)cancelAnimationFrame(raf);size.disconnect();near.disconnect();changes.disconnect();
      canvas.removeEventListener('webglcontextlost',onLost);pref.removeEventListener('change',refresh);
      document.removeEventListener('visibilitychange',refresh);gl.deleteProgram(program);gl.deleteBuffer(vertices);};
  },[variant]);
  return <canvas className="campaign-optics" ref={ref} aria-hidden="true"/>;
}
