'use client';

import { useId, useState } from 'react';
import { Button } from '@ui-sdk/react/button';
import { EveChatPanel } from './EveChatPanel';
import { heroEntryScenes, type HeroScene } from '@/lib/djys-hero-scenes';

export function EveHeroConcierge({ onScene }: { onScene?: (scene:HeroScene)=>void }) {
  const [open,setOpen] = useState(false);
  const id = useId();
  return <section className="mh-eve-inline" aria-label="DJ YS event concierge">
    <Button type="button" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(value=>!value)}>
      {open ? 'Close Eve' : 'Talk to Eve'}
    </Button>
    <div id={id} hidden={!open} className="mh-eve-conversation">
      {open && <>
        <EveChatPanel channel="customer" />
        {onScene && <div role="group" aria-label="Go to a room without chatting" className="mh-eve-room-links">
          {heroEntryScenes.map(({ id:scene, label })=><Button key={scene} type="button" onClick={()=>{onScene(scene);setOpen(false);}}>{label}</Button>)}
        </div>}
      </>}
    </div>
  </section>;
}
