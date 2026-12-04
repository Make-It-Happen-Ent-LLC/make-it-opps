'use client';
import { Button } from '@ui-sdk/react/button';
import Image from 'next/image';
import { heroEntryForFilm, heroEntryScenes, heroScenes, type HeroScene } from '@/lib/djys-hero-scenes';
// Actual event stills, ranked separately from video posters. Existing video files are unchanged.
const railStills: Partial<Record<HeroScene,string>> = {
  arena:'/media/selected/arena-jersey-20.jpeg',
  wedding:'/media/selected/wedding-ceremony-poster.jpg',
  corporate:'/media/selected/ces-audiocu-poster.jpg',
  nightlife:'/media/field-notes/first-avenue-clean.webp',
};
export function HeroScenePicker({active,onPick}:{active:HeroScene;onPick:(id:HeroScene)=>void}) {
  return <div className="room-picker djys-scene-picker" aria-label="DJ YS scenes">
    <p className="djys-room-label mh-mono">Choose your room</p>
    <div className="djys-scene-options" role="group" aria-label="Choose your event">{heroEntryScenes.map((s,index)=>
      <Button key={s.id} type="button" aria-pressed={s.id===heroEntryForFilm(active)} onClick={()=>onPick(s.id)}>
        <Image className="djys-scene-still" src={railStills[s.id] ?? s.poster} width={72} height={40} sizes="72px" alt="" />
        <span><i aria-hidden="true">0{index+1}</i>{s.label}</span>
      </Button>
    )}</div>
    <p className="djys-scene-caption" aria-live="polite">{heroScenes.find(item=>item.id===active)?.caption}</p>
  </div>;
}
