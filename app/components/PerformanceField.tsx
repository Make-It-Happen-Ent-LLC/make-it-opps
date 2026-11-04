"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Props = { playing: boolean };

const cameraStates = [
  [0, 1.2, 7.5], [-2.7, 1.7, 6.4], [2.4, 1.2, 6], [0, 2.7, 7.2], [0, 4.5, 9.5]
] as const;

function CameraRig({stage, reduced}:{stage:number; reduced:boolean}){
  const {camera} = useThree();
  const target = useMemo(() => new THREE.Vector3(...cameraStates[stage]), [stage]);
  useFrame(() => {
    if(reduced) camera.position.copy(target); else camera.position.lerp(target, .045);
    camera.lookAt(0,0,0);
  });
  return null;
}

function ArenaRings({stage}:{stage:number}){
  const group = useRef<THREE.Group>(null);
  useFrame(({clock}) => {
    if(!group.current) return;
    group.current.rotation.z = clock.elapsedTime * .035;
  });
  return <group ref={group} rotation={[1.1,0,.15]}>
    {[2.1,3.1,4.2,5.4].map((r,i)=><mesh key={r}>
      <torusGeometry args={[r,.018 + i*.005,8,160]} />
      <meshBasicMaterial color={i === Math.min(stage,3) ? "#a53cff" : "#2b1839"} transparent opacity={.45 + i*.08}/>
    </mesh>)}
  </group>
}

function Crowd({stage, playing, reduced}:{stage:number; playing:boolean; reduced:boolean}){
  const refs = useRef<THREE.Mesh[]>([]);
  const points = useMemo(() => Array.from({length: 90},(_,i)=>{
    const a = (i/90)*Math.PI*2;
    const radius = 2.8 + (i%7)*.16;
    return new THREE.Vector3(Math.cos(a)*radius, -1.3 + ((i*17)%13)*.09, Math.sin(a)*radius*.28);
  }),[]);
  useFrame(({clock}) => {
    if(!playing || reduced) return;
    refs.current.forEach((mesh,i)=>{
      if(!mesh) return;
      const pulse = .65 + .35*Math.sin(clock.elapsedTime*2.2+i*.47+stage);
      mesh.scale.setScalar(pulse);
    });
  });
  return <group>{points.map((p,i)=><mesh key={i} position={p} ref={m=>{if(m) refs.current[i]=m}}>
    <sphereGeometry args={[.028 + (i%4)*.006,8,8]} />
    <meshBasicMaterial color={i%11===0 ? "#b6ff38" : i%3===0 ? "#a53cff" : "#f4f1ff"} transparent opacity={stage===0?.35:.72}/>
  </mesh>)}</group>
}

function SignalPath({stage}:{stage:number}){
  const pts:[number,number,number][]=[[-4,-.2,0],[-2.5,.4,.05],[-1,.1,0],[.2,.8,.08],[1.6,.3,0],[3.4,.9,.04],[4.4,.2,0]];
  return <>
    <Line points={pts} color="#402052" transparent opacity={.75} lineWidth={1.2}/>
    <Line points={pts.slice(0,Math.min(pts.length,stage+3))} color="#a53cff" lineWidth={3.2}/>
    <mesh position={pts[Math.min(pts.length-1,stage+2)]}>
      <sphereGeometry args={[.1,16,16]}/><meshBasicMaterial color={stage===4?"#b6ff38":"#f6e9ff"}/>
    </mesh>
  </>;
}

function StageForms({stage}:{stage:number}){
  return <group>
    {stage>=1 && <group position={[-2.6,.55,-.2]}>
      {[0,1,2].map(i=><mesh key={i} position={[i*.55,i*.12,0]} rotation={[0,-.18,.03]}>
        <boxGeometry args={[.42,1.15,.025]}/><meshBasicMaterial color={i===1?"#a53cff":"#eee8f7"} transparent opacity={.55}/>
      </mesh>)}
    </group>}
    {stage>=2 && <mesh position={[1.8,.7,-.15]} rotation={[.15,-.25,.03]}>
      <boxGeometry args={[2.4,1.35,.04]}/><meshBasicMaterial color="#f7f4fb" transparent opacity={.74}/>
    </mesh>}
    {stage>=3 && <group position={[0,-.3,.1]}>
      {[0,1,2,3,4].map(i=><mesh key={i} position={[(i-2)*.62,Math.sin(i)*.22,0]}>
        <boxGeometry args={[.42,.42,.08]}/><meshBasicMaterial color={i<4?"#a53cff":"#b6ff38"}/>
      </mesh>)}
    </group>}
    {stage>=4 && <mesh position={[0,.1,-.3]} rotation={[0,0,.2]}>
      <torusGeometry args={[3.4,.035,10,140,Math.PI*1.75]}/><meshBasicMaterial color="#b6ff38"/>
    </mesh>}
  </group>
}

function Scene({stage,playing,reduced}:{stage:number;playing:boolean;reduced:boolean}){
  return <>
    <color attach="background" args={["#07050b"]}/>
    <fog attach="fog" args={["#07050b",7,18]}/>
    <CameraRig stage={stage} reduced={reduced}/>
    <ArenaRings stage={stage}/><Crowd stage={stage} playing={playing} reduced={reduced}/><SignalPath stage={stage}/><StageForms stage={stage}/>
  </>;
}

export default function PerformanceField({playing}:Props){
  const [stage,setStage]=useState(0); const [reduced,setReduced]=useState(false); const [visible,setVisible]=useState(true);
  const webgl=useMemo(()=>{
    if(typeof document==="undefined") return false;
    const probe=document.createElement("canvas");
    return Boolean(probe.getContext("webgl2")||probe.getContext("webgl"));
  },[]);
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const update=()=>setReduced(media.matches); const onStage=(e:Event)=>setStage((e as CustomEvent<{stage:number}>).detail.stage);
    const onVis=()=>setVisible(!document.hidden); update(); media.addEventListener("change",update); window.addEventListener("djys:stage",onStage); document.addEventListener("visibilitychange",onVis);
    return()=>{media.removeEventListener("change",update);window.removeEventListener("djys:stage",onStage);document.removeEventListener("visibilitychange",onVis)};
  },[]);
  if(reduced) return null;
  if(!webgl) return null;
  return <Canvas className="performance-canvas" dpr={[1,1.6]} gl={{antialias:true,powerPreference:"high-performance"}} camera={{position:[0,1.2,7.5],fov:45}}>
    <Scene stage={stage} playing={playing&&visible} reduced={reduced}/>
  </Canvas>;
}
