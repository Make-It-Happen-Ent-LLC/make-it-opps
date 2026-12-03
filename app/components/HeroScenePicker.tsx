'use client';
import { Button } from '@ui-sdk/react/button';
import { heroScenes, type HeroScene } from '@/lib/djys-hero-scenes';
export function HeroScenePicker({active,onPick}:{active:HeroScene;onPick:(id:HeroScene)=>void}) {
  return <div className="room-picker djys-scene-picker" aria-label="DJ YS scenes">
    <div className="djys-scene-options" role="group" aria-label="Choose an event scene">{heroScenes.map(s=>
      <Button key={s.id} type="button" aria-pressed={s.id===active} onClick={()=>onPick(s.id)}>{s.label}</Button>
    )}</div>
    <p className="djys-scene-caption" aria-live="polite">{heroScenes.find(item=>item.id===active)?.caption}</p>
  </div>;
}
