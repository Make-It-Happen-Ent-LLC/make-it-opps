'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { Center, Environment, Lightformer, useGLTF } from '@react-three/drei';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
function Mark({onReady}:{onReady:()=>void}){
 const {scene}=useGLTF('/models/djys-monogram.glb');
 const turn=useRef<THREE.Group>(null);
 const startedAt=useRef<number|null>(null);
 const model=useMemo(()=>{
  const copy=scene.clone(true);
  copy.traverse(o=>{if(o instanceof THREE.Mesh){
   const mats=Array.isArray(o.material)?o.material:[o.material];
   o.material=mats.map(m=>{const material=m.clone();if(material instanceof THREE.MeshStandardMaterial){material.color.set('#d8cdb7');material.metalness=.88;material.roughness=.24;material.envMapIntensity=1.35;}return material;});
  }});
  // Presentation transforms only: the archived logo geometry stays unchanged.
  const oriented=new THREE.Group();oriented.rotation.x=Math.PI/2;oriented.add(copy);oriented.updateMatrixWorld(true);
  const size=new THREE.Box3().setFromObject(oriented).getSize(new THREE.Vector3());
  oriented.scale.setScalar(1.42/Math.max(size.y,.01));
  return oriented;
 },[scene]);
 useEffect(onReady,[onReady]);
 useFrame(({clock,invalidate})=>{if(startedAt.current===null)startedAt.current=clock.elapsedTime;const elapsed=clock.elapsedTime-startedAt.current;if(turn.current){const t=Math.min(elapsed,4.5);turn.current.rotation.y=-.16+Math.sin(t*.42)*.24;turn.current.rotation.x=Math.sin(t*.28)*.035;turn.current.position.y=Math.sin(t*.42)*.018;}if(elapsed<4.5)invalidate();});
 return <group ref={turn}><Center><primitive object={model}/></Center></group>;
}
export default function MonogramCanvas({onReady}:{onReady:()=>void}){return <Canvas frameloop="demand" dpr={[1,1.25]} camera={{position:[0,0,2.75],fov:35}} gl={{alpha:true,antialias:true}} aria-label="Original DJ YS three-dimensional monogram, gently turning in studio light">
 <ambientLight intensity={.45}/><directionalLight position={[2,3,4]} intensity={2.5} color="#fff5dd"/>
 <Environment resolution={128} frames={1}><Lightformer intensity={4} position={[-2,1.8,3]} rotation={[0,.4,0]} scale={[1,4,1]}/><Lightformer intensity={2.5} color="#e8be6a" position={[3,.4,1]} rotation={[0,-Math.PI/2,0]} scale={[1,4,1]}/><Lightformer intensity={3} position={[0,3,-2]} rotation={[Math.PI/2,0,0]} scale={[4,2,1]}/></Environment>
 <Suspense fallback={null}><Mark onReady={onReady}/></Suspense>
 </Canvas>}
