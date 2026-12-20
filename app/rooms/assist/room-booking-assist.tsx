'use client';

import { useRef, useState, type FormEvent } from 'react';
import { JSONUIProvider, Renderer, defineRegistry } from '@json-render/react';
import { bookingDecisionInput, bookingKindLabels, suggestBooking, type BookingCue } from '@/lib/booking-decision';
import { buildRoomsAssistSpec, roomsAssistCatalog, roomsOpenBookingAction, validateRoomsAssistSpec } from '@/lib/rooms-booking-catalog';
import { noRoomSuggestion, roomBooking, roomBookingHref, roomSuggestion, type RoomId, type RoomSuggestion } from '@/lib/rooms-booking';
import styles from './assist.module.css';

function Arrow() {
  return <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function openBooking(input: unknown) {
  roomsOpenBookingAction(input, (href) => window.location.assign(href));
}

const { registry } = defineRegistry(roomsAssistCatalog, {
  components: {
    Recommendation: ({ props, children }) => <div className={styles.result} aria-live="polite"><h2>{props.title}</h2><p>{props.description}</p>{children}</div>,
    OpenBooking: ({ props, on }) => {
      const click = on('click');
      return <a className={styles.action} href={roomBookingHref(props.kind)} onClick={(event) => {
        // Let normal browser link affordances work for open-in-new-tab etc.
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !click.bound) return;
        event.preventDefault();
        click.emit();
      }}>{props.label}<Arrow /></a>;
    },
  },
  actions: { open_booking: async (params) => { openBooking(params); } },
});
const handlers = { open_booking: async (params: Record<string, unknown>) => { openBooking(params); } };

const audiences: Record<BookingCue['audience'], string> = {
  couple: 'A couple', team: 'A company or team', nonprofit: 'A nonprofit', fans: 'An audience or fans',
  friends: 'Friends or family', 'sports-team': 'A sports team', promoter: 'A promoter', unsure: 'Still deciding',
};
const formats: Record<BookingCue['format'], string> = {
  ceremony: 'Ceremony', celebration: 'Celebration', program: 'Scheduled program', 'live-show': 'Live show',
  'game-show': 'Game show', 'in-arena': 'Arena entertainment', reception: 'Reception', unsure: 'Still deciding',
};

export function RoomsBookingAssist({ room }: { room: RoomId | null }) {
  const [result, setResult] = useState<RoomSuggestion | null>(null);
  const [pending, setPending] = useState(false);
  const request = useRef(0);
  const activeRoom = room ? roomBooking[room] : null;
  const back = room ? ({ arena: '/sports', weddings: '/weddings', live: '/live', corporate: '/corporate-events' }[room]) : '/#experiences';
  const fallbackHref = roomBookingHref(activeRoom?.kind);
  const built = result && buildRoomsAssistSpec(result);
  const checked = built && validateRoomsAssistSpec(built);

  function invalidate() {
    request.current++;
    setResult(null);
    setPending(false);
  }

  async function decide(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const cue = bookingDecisionInput.safeParse({ audience: data.get('audience'), format: data.get('format') });
    if (!cue.success) return;
    const version = ++request.current;
    setPending(true);
    setResult(null);
    let decision: RoomSuggestion = noRoomSuggestion;
    try {
      const deterministic = roomSuggestion.safeParse(await suggestBooking(cue.data));
      if (deterministic.success) decision = deterministic.data;
      if (decision.kind === null && cue.data.audience !== 'unsure' && cue.data.format !== 'unsure') {
        const response = await fetch('/api/rooms/decide', {
          method: 'POST', cache: 'no-store', signal: AbortSignal.timeout(4000),
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(cue.data),
        });
        if (response.ok) {
          const validated = roomSuggestion.safeParse(await response.json());
          if (validated.success) decision = validated.data;
        }
      }
    } catch { /* Direct browser navigation and deterministic rules remain available. */ }
    if (version === request.current) {
      setResult(decision);
      setPending(false);
    }
  }

  return <main className={styles.page} id="main">
    <a href={back} className={styles.back}>← {activeRoom ? `Back to ${activeRoom.label}` : 'Back to the rooms'}</a>
    <div className={styles.spread}>
      <header>
        <p className={styles.kicker}>DJ YS / {activeRoom?.label ?? 'The Rooms'}</p>
        <h1>Find your <em>room.</em></h1>
        <p>Two quick choices point you to the right inquiry. You’re always free to choose for yourself.</p>
      </header>
      <div>
        <form onSubmit={decide} onChange={invalidate} className={styles.form}>
          <label htmlFor="rooms-audience">Who are you planning for?</label>
          <select id="rooms-audience" name="audience" defaultValue="" required>
            <option value="" disabled>Select an audience</option>
            {Object.entries(audiences).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <label htmlFor="rooms-format">What’s the format?</label>
          <select id="rooms-format" name="format" defaultValue="" required>
            <option value="" disabled>Select a format</option>
            {Object.entries(formats).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
          <button className={styles.submit} type="submit" disabled={pending}>{pending ? 'Checking…' : 'Find my booking'}</button>
        </form>
        {checked?.success && <JSONUIProvider registry={registry} handlers={handlers}><Renderer spec={checked.data} registry={registry} /></JSONUIProvider>}
        <a className={styles.direct} href={fallbackHref}>{activeRoom ? `Skip to ${bookingKindLabels[activeRoom.kind]} booking` : 'Skip to booking'} <Arrow /></a>
      </div>
    </div>
  </main>;
}
