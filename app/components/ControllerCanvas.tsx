'use client';
import { Canvas, useThree } from '@react-three/fiber';
import { useGLTF, Center } from '@react-three/drei';
import { Suspense, useEffect, useMemo } from 'react';
import * as THREE from 'three';
function Board({progress}:{progress:number}){
 const {scene}=useGLTF('/models/djys-flx10.glb');
 const model=useMemo(()=>scene.clone(true),[scene]);
 const invalidate=useThree(s=>s.invalidate);
 useEffect(()=>{
  model.traverse(obj=>{if(/^(wheelLeft|wheelRight)$/.test(obj.name))obj.rotation.y=progress*Math.PI*4});invalidate();
 },[model,progress,invalidate]);
 const scale=useMemo(()=>{const size=new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());return 6.8/Math.max(size.x,size.z)},[model]);
 return <Center><primitive object={model} scale={scale}/></Center>;
}
export default function ControllerCanvas({progress}:{progress:number}){return <Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[0,7.8,6.2],fov:40}} gl={{alpha:true,antialias:true}} aria-label="DJ controller with two DJ YS jog wheels"><ambientLight intensity={1.7}/><directionalLight position={[0,6,4]} intensity={4}/><directionalLight position={[-4,3,-2]} intensity={3} color="#e6c47f"/><Suspense fallback={null}><Board progress={progress}/></Suspense></Canvas>}
