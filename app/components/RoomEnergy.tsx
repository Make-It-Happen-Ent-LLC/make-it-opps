import { PrincipalGuarantee } from './PrincipalGuarantee';

const phases = [
  ['Cocktail', 'Conversational', 'Warm soul, nu-disco, and jazz-inflected R&B. The mix gives the room energy without making guests compete with it.', '68–72 dB · 92–108 BPM'],
  ['Dinner & toasts', 'Speech first', 'Keep music underneath conversation, then leave room for the microphone and the sound of the room.', '64–70 dB · 88–104 BPM'],
  ['Formalities', 'Cue-led', 'Walk-ups, first dances and introductions are cued with the planner or producer before the room hears them.', 'Timing follows the run of show'],
  ['Peak floor', 'Full room', 'Build toward open-format live blends and respond to who is actually dancing.', '90–94 dB · 100–128 BPM'],
] as const;

export function RoomEnergy({ kind }: { kind: 'wedding' | 'corporate' }) {
  return <section className="flagship-energy" aria-labelledby="flagship-energy-title">
    <div>
      <p className="flagship-eyebrow">The run of show</p>
      <h2 id="flagship-energy-title">{kind === 'wedding' ? 'How does DJ YS structure a wedding reception?' : 'How does DJ YS pace a corporate program and reception?'}</h2>
      <p>Jordan shapes the room in four phases. These levels and tempos illustrate the pacing; the venue’s rules, audience and sound check set the actual limits.</p>
    </div>
    <div className="flagship-energy-phases">{phases.map(([name, intent, description, range], i) =>
      <details name={'room-energy-' + kind} key={name} open={i===0}><summary><span>{String(i+1).padStart(2,'0')}</span><strong>{name}</strong><small>{intent}</small></summary><div><p>{description}</p><small>{range}</small></div></details>
    )}</div>
    <PrincipalGuarantee />
  </section>;
}
