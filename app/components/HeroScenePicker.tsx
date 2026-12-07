'use client';
import { Button } from '@ui-sdk/react/button';
import { heroScenes, type HeroScene } from '@/lib/djys-hero-scenes';

export function HeroScenePicker({active,onPick}:{active:HeroScene;onPick:(id:HeroScene)=>void}) {
  const caption = heroScenes.find(item => item.id === active)?.caption;
  return <div className="room-picker djys-scene-picker" aria-label="DJ YS scenes">
    <p className="djys-scene-chapter mh-mono" aria-hidden="true">Chapter</p>
    <div className="djys-scene-options" role="group" aria-label="Choose an event scene">{heroScenes.map((s, index) =>
      <Button
        key={s.id}
        type="button"
        aria-pressed={s.id === active}
        aria-label={`${String(index + 1).padStart(2, '0')} ${s.label}`}
        onClick={() => onPick(s.id)}
      >
        <span className="djys-scene-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <span className="djys-scene-label">{s.label}</span>
        <span className="djys-scene-progress" aria-hidden="true" />
      </Button>
    )}</div>
    <p className="djys-scene-caption" aria-live="polite">
      <span key={active} className="djys-scene-caption-text">{caption}</span>
    </p>
  </div>;
}
