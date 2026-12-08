'use client';

import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { PrincipalGuarantee } from './PrincipalGuarantee';
import './room-energy.css';

const phases = [
  {
    name: 'Cocktail Hour',
    mode: 'Conversational',
    level: [68, 72],
    bpm: [92, 108],
    detail: { wedding: 'Warm soul and jazz-inflected R&B welcome guests moving from the ceremony to cocktails, with room to greet each other.', corporate: 'Warm soul and nu-disco give check-in and networking a pace while guests can still hear names and introductions.' },
  },
  {
    name: 'Dinner & Toasts',
    mode: 'Speech first',
    level: [64, 70],
    bpm: [88, 104],
    detail: { wedding: 'Jordan keeps dinner music underneath conversation and checks the microphone handoff before each toast.', corporate: 'Jordan coordinates the podium and wireless handoffs with the producer, then brings music back between speakers.' },
  },
  {
    name: 'Formalities',
    mode: 'Cue-led',
    level: null,
    bpm: null,
    detail: { wedding: 'Grand entrances and the first dance follow the planner’s cue, with introductions and song edits confirmed before guests arrive.', corporate: 'Speaker walk-ons, award presentations and the cue back to music follow the producer’s run of show.' },
  },
  {
    name: 'Peak Dance Floor',
    mode: 'Full floor',
    level: [90, 94],
    bpm: [100, 128],
    detail: { wedding: 'Open-format blends move from family favorites into R&B, hip-hop and house, building the set around the guests on the floor.', corporate: 'If the program continues into a reception, Jordan shifts from stage cues to an open-format set that follows the crowd.' },
  },
] as const;

type Phase = typeof phases[number];
type Kind = 'wedding' | 'corporate';

function selectFromKey(key: string, current: number) {
  switch (key) {
    case 'ArrowRight': return (current + 1) % phases.length;
    case 'ArrowLeft': return (current + phases.length - 1) % phases.length;
    case 'Home': return 0;
    case 'End': return phases.length - 1;
    default: return null;
  }
}

const ticks = [96, 88, 80, 72, 64] as const;
const x = (index: number) => 90 + 85 * index;
const y = (level: number) => 20 + (96 - level) * 3.5;
const phaseNumber = (index: number) => String(index + 1).padStart(2, '0');
const range = (values: readonly [number, number]) => values.join('–');

function EnergyChart({ active }: { active: number }) {
  const first = phases[0].level;
  const second = phases[1].level;
  return (
    <figure className="room-energy-graph">
      <figcaption>
        <span>Sound level by phase</span>
        <span>Illustrative dB ranges</span>
      </figcaption>
      <svg viewBox="0 0 400 172" aria-hidden="true" focusable="false">
        {ticks.map(tick => (
          <g key={tick}>
            <line className="room-energy-grid" x1="45" x2="386" y1={y(tick)} y2={y(tick)} />
            <text className="room-energy-axis" x="30" y={y(tick) + 4} textAnchor="end">{tick}</text>
          </g>
        ))}
        <line className="room-energy-guide" x1={x(0)} x2={x(1)} y1={y((first[0] + first[1]) / 2)} y2={y((second[0] + second[1]) / 2)} />
        {phases.map((phase, index) => (
          <g className="room-energy-plot-phase" data-active={index === active || undefined} key={phase.name}>
            {index === active && <rect className="room-energy-band" x={x(index) - 27} y="9" width="54" height="135" />}
            {phase.level ? (
              <>
                <line className="room-energy-range" x1={x(index)} x2={x(index)} y1={y(phase.level[1])} y2={y(phase.level[0])} />
                <path className="room-energy-cap" d={`M ${x(index) - 7} ${y(phase.level[1])} h 14 M ${x(index) - 7} ${y(phase.level[0])} h 14`} />
              </>
            ) : <text className="room-energy-cue" x={x(index)} y={y(79)} textAnchor="middle">Cue-led</text>}
            <text className="room-energy-phase-index" x={x(index)} y="163" textAnchor="middle">{phaseNumber(index)}</text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

function PhaseReadout({ phase, index, kind }: { phase: Phase; index: number; kind: Kind }) {
  return (
    <>
      <p className="room-energy-meta">{phaseNumber(index)} / {phase.mode}</p>
      <h3>{phase.name}</h3>
      <p>{phase.detail[kind]}</p>
      <dl className="room-energy-telemetry">
        <div>
          <dt>{phase.level ? 'Illustrative level' : 'Cue precision'}</dt>
          <dd>{phase.level ? `${range(phase.level)} dB` : 'Timed to the program'}</dd>
        </div>
        <div>
          <dt>{phase.bpm ? 'Tempo range' : 'Music direction'}</dt>
          <dd>{phase.bpm ? `${range(phase.bpm)} BPM` : 'Set by the moment'}</dd>
        </div>
      </dl>
    </>
  );
}

export function RoomEnergy({ kind }: { kind: Kind }) {
  const id = useId();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const [active, setActive] = useState(0);
  const tabId = (index: number) => `${id}-tab-${index}`;
  const panelId = (index: number) => `${id}-phase-${index}`;

  function move(event: KeyboardEvent<HTMLButtonElement>, from: number) {
    const next = selectFromKey(event.key, from);
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section className="flagship-energy room-energy" aria-labelledby={`${id}-title`}>
      <header className="room-energy-intro">
        <p className="room-energy-meta">The run of show</p>
        <h2 id={`${id}-title`}>{kind === 'wedding' ? 'How does DJ YS structure a wedding reception?' : 'How does DJ YS pace a corporate program and reception?'}</h2>
        <p>{kind === 'wedding' ? 'Jordan takes the reception from cocktails and toasts to the first dance and a full floor. The planner and DJ agree on cues; Jordan reads the room as it fills.' : 'Jordan sets the pace from arrivals and networking to speakers and awards, then shifts into live mixing if the event calls for a dance floor.'}</p>
      </header>
      <div className="room-energy-workspace">
        <div className="room-energy-tabs" role="tablist" aria-label="Event phases" aria-orientation="horizontal">
          {phases.map((phase, index) => (
            <button
              key={phase.name}
              ref={node => { tabs.current[index] = node; }}
              id={tabId(index)}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-controls={panelId(index)}
              tabIndex={active === index ? 0 : -1}
              onClick={() => setActive(index)}
              onKeyDown={event => move(event, index)}
            >
              <span aria-hidden="true" className="room-energy-tab-number">{phaseNumber(index)}</span>
              <span>{phase.name}</span>
            </button>
          ))}
        </div>
        {phases.map((phase, index) => (
          <div
            className="room-energy-panel"
            role="tabpanel"
            id={panelId(index)}
            aria-labelledby={tabId(index)}
            hidden={active !== index}
            tabIndex={0}
            key={phase.name}
          >
            <PhaseReadout phase={phase} index={index} kind={kind} />
          </div>
        ))}
        <EnergyChart active={active} />
      </div>
      <p className="room-energy-note">Levels and tempos are examples, not specifications or guarantees. The venue’s limits, sound check and audience determine the actual settings.</p>
      <PrincipalGuarantee />
    </section>
  );
}
