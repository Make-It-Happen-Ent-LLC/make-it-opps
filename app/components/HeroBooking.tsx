'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { bookingEventType } from '@/lib/booking-context';
import { bookingHref, rooms } from '@/lib/flagship-routing';
import { bookingDraftKey, readBookingDraft, type BookingDraft } from '@/lib/flagship-planner';

type Room = typeof rooms[number];
type Stage = 'closed' | 'event' | 'place';
type EventDetails = { room: Room | ''; date: string; city: string; flexible: boolean };
const roomLabels: Record<Room, string> = {
  wedding: 'Wedding',
  corporate: 'Corporate',
  sports: 'Sports & arena',
  live: 'Artists & live',
  private: 'Private celebration',
  press: 'Press & media',
};

function getDraft(): BookingDraft {
  try { return readBookingDraft(window.sessionStorage.getItem(bookingDraftKey)); }
  catch { return readBookingDraft(null); }
}

function startDetails(room: Room | '', draft: BookingDraft): EventDetails {
  return room && draft.event === bookingEventType(room)
    ? { room, date: draft.date, city: draft.venue, flexible: draft.flexible }
    : { room, date: '', city: '', flexible: false };
}

export function HeroBooking({ initialRoom, className, onOpenChange }: { initialRoom?: Room; className?: string; onOpenChange?: (open: boolean) => void }) {
  const router = useRouter();
  const panelId = useId();
  const titleId = `${panelId}-title`;
  const trigger = useRef<HTMLAnchorElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldMoveFocus = useRef(false);
  const [stage, setStage] = useState<Stage>('closed');
  const [details, setDetails] = useState<EventDetails>({ room: initialRoom ?? '', date: '', city: '', flexible: false });
  const [storageError, setStorageError] = useState(false);
  const open = stage !== 'closed';
  const openChange = useRef(onOpenChange);

  useEffect(() => { openChange.current = onOpenChange; }, [onOpenChange]);
  useEffect(() => {
    if (!open) return;
    openChange.current?.(true);
    return () => openChange.current?.(false);
  }, [open]);

  function go(next: Stage) {
    shouldMoveFocus.current = true;
    setStorageError(false);
    setStage(next);
  }

  useEffect(() => {
    if (!shouldMoveFocus.current) return;
    shouldMoveFocus.current = false;
    if (stage === 'closed') trigger.current?.focus();
    else heading.current?.focus();
  }, [stage]);

  function begin(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const draft = getDraft();
    const remembered = rooms.find(room => bookingEventType(room) === draft.event);
    setDetails(startDetails(initialRoom ?? remembered ?? '', draft));
    go('event');
  }

  function complete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (stage === 'event') { if (details.room) go('place'); return; }
    if (!details.room) { go('event'); return; }

    const intent = bookingEventType(details.room);
    const current = getDraft();
    const previous = current.event === intent ? current : readBookingDraft(null);
    const date = details.flexible ? '' : details.date;
    const checked = readBookingDraft(JSON.stringify({
      ...previous,
      event: intent,
      date,
      flexible: !date,
      venue: details.city,
      step: 2,
    }));
    const href = bookingHref(details.room);

    try { window.sessionStorage.setItem(bookingDraftKey, JSON.stringify(checked)); }
    catch {
      if (checked.date || checked.venue) {
        setStorageError(true);
        return;
      }
    }
    router.push(href);
  }

  return <div className={['hero-booking', className].filter(Boolean).join(' ')} data-open={open} data-step={stage}
    onKeyDown={event => {
      if (event.key === 'Escape' && open && !event.defaultPrevented) { event.stopPropagation(); go('closed'); }
    }}>
    {!open && (
      // eslint-disable-next-line @next/next/no-html-link-for-pages -- Native no-JS fallback; no hero prefetch.
      <a ref={trigger} className="hero-booking-trigger" href={bookingHref(initialRoom)}
      aria-expanded={false} aria-controls={panelId} onClick={begin}>
      Book now <span aria-hidden="true">↗</span>
    </a>)}
    <section className="hero-booking-panel" id={panelId} aria-labelledby={titleId} hidden={!open}>
      {open && <>
        <div className="hero-booking-header">
          <div><p className="hero-booking-progress">Step {stage === 'event' ? 1 : 2} of 2</p>
            <h2 id={titleId} ref={heading} tabIndex={-1}>
              {stage === 'event' ? 'Tell us about your event' : 'Where’s it happening?'}
            </h2>
          </div>
          <button className="hero-booking-close" type="button" aria-label="Close booking questions" onClick={() => go('closed')}>×</button>
        </div>
        <form onSubmit={complete}>
          <div className="hero-booking-fields">
            {stage === 'event' ? <>
              <label>Event type
                <select value={details.room} required onChange={event => {
                  const room = rooms.find(option => option === event.target.value) ?? '';
                  if (room !== details.room) setDetails(startDetails(room, getDraft()));
                }}>
                  <option value="" disabled>Choose an event</option>
                  {rooms.map(room => <option key={room} value={room}>{roomLabels[room]}</option>)}
                </select>
              </label>
              <label>Event date (optional)
                <input type="date" value={details.date}
                  onChange={event => setDetails(current => ({ ...current, date: event.target.value, flexible: false }))} />
                <small>Leave blank if your date is flexible.</small>
              </label>
            </> : <>
              <label>Event city (optional)
                <input type="text" maxLength={120} value={details.city} autoComplete="off"
                  placeholder="Minneapolis, MN" onChange={event => setDetails(current => ({ ...current, city: event.target.value }))} />
              </label>
              <label className="hero-booking-flexible">
                <input type="checkbox" checked={details.flexible}
                  onChange={event => setDetails(current => ({ ...current, flexible: event.target.checked }))} />
                My date is flexible
              </label>
            </>}
          </div>
          <div className="hero-booking-actions">
            {stage === 'place' && <button type="button" onClick={() => go('event')}>Back</button>}
            <button className="hero-booking-primary" type="submit">
              {stage === 'event' ? 'Next' : 'Continue to booking'} <span aria-hidden="true">↗</span>
            </button>
          </div>
          {storageError && <p role="status">Your browser couldn’t save these details.{' '}
            <a href={bookingHref(details.room || undefined)}>Continue to booking without saving</a>.
          </p>}
        </form>
      </>}
    </section>
  </div>;
}
