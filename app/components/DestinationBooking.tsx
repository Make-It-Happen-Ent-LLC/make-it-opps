'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { AvailabilityForm } from './AvailabilityForm';
import { trackConversion } from './ConversionEvents';
import { dateInCentralTime, destinationBooking, isRequestDate, monthDates, moveMonth, type DestinationBookingVariant } from '../../lib/destination-booking';
import s from './DestinationBooking.module.css';

type Selection = { date: string; format: string };
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dateLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' });

export function DestinationBooking({ variant }: { variant: DestinationBookingVariant }) {
  const profile = destinationBooking[variant];
  const [today, setToday] = useState('');
  const [month, setMonth] = useState('');
  const [date, setDate] = useState('');
  const [format, setFormat] = useState('');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const heading = useId();
  const monthHeading = useId();
  const formRegion = useRef<HTMLDivElement>(null);
  const pickerRegion = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initialize = window.setTimeout(() => {
      const value = dateInCentralTime();
      setToday(value);
      setMonth(value.slice(0, 7));
    }, 0);
    return () => window.clearTimeout(initialize);
  }, []);
  useEffect(() => {
    if (editing) pickerRegion.current?.focus();
    else if (selection) formRegion.current?.focus();
  }, [selection, editing]);

  const firstMonth = today.slice(0, 7);
  const lastMonth = firstMonth ? moveMonth(firstMonth, 36) : '';
  const calendar = month ? monthDates(month) : null;
  function confirm(nextDate: string) {
    if (!selection) trackConversion('booking_started');
    setSelection({ date: nextDate, format });
    setEditing(false);
  }
  function revise() {
    if (!selection) return;
    setDate(selection.date);
    if (selection.date) setMonth(selection.date.slice(0, 7));
    setFormat(selection.format);
    setEditing(true);
  }

  return <section id="booking-dates" className={s.section} data-booking-variant={variant} aria-labelledby={heading}>
    <div className={s.summary}>
      <p className={s.kicker}>{profile.kicker}</p>
      <h2 id={heading}>{profile.title}</h2>
      <p>{profile.description}</p>
      <p className={s.disclaimer}>This calendar lets you request a date. It does not show availability or hold a date.</p>
      <noscript><p><a href="/booking">Open the booking form</a> to request your date.</p></noscript>
    </div>
    <div className={s.body}>
      {selection && <div className={s.request} hidden={editing} ref={formRegion} tabIndex={-1} aria-label={`${profile.kicker} details`}>
        <div className={s.selection}><p><strong>{selection.date ? dateLabel.format(new Date(`${selection.date}T00:00:00Z`)) : 'Date flexible'}</strong>{selection.format ? ` · ${selection.format}` : ''}</p><button type="button" disabled={sending} onClick={revise}>Change date or format</button></div>
        <AvailabilityForm initialEventType={profile.eventType} destination={{ profile, date: selection.date, format: selection.format, onSendingChange: setSending }} />
      </div>}
      {(!selection || editing) && <div className={s.picker} ref={pickerRegion} tabIndex={-1} aria-label="Choose date and format">
        <label className={s.intent}>{profile.intentLabel}
          <select value={format} onChange={event => setFormat(event.target.value)}>
            <option value="">Still deciding</option>
            {profile.formats.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>
        <p className={s.dateLabel}>{profile.dateLabel} <span>Optional</span></p>
        {calendar && <div className={s.calendar} role="group" aria-labelledby={monthHeading}>
          <div className={s.monthBar}>
            <button type="button" aria-label="Previous month" disabled={month <= firstMonth} onClick={() => setMonth(moveMonth(month, -1))}>←</button>
            <strong id={monthHeading} aria-live="polite">{calendar.name}</strong>
            <button type="button" aria-label="Next month" disabled={month >= lastMonth} onClick={() => setMonth(moveMonth(month, 1))}>→</button>
          </div>
          <div className={s.days}>
            {weekdays.map(day => <span key={day} className={s.weekday}>{day}</span>)}
            {Array.from({ length: calendar.leading }, (_, index) => <span aria-hidden="true" key={`pad-${index}`} />)}
            {calendar.days.map(day => <button type="button" key={day} disabled={day < today} aria-pressed={date === day} aria-label={dateLabel.format(new Date(`${day}T00:00:00Z`))} onClick={() => setDate(day)}>{Number(day.slice(-2))}</button>)}
          </div>
        </div>}
        <div className={s.actions}>
          <button type="button" disabled={!isRequestDate(date, today, lastMonth)} onClick={() => confirm(date)}>Continue with date <span aria-hidden="true">↗</span></button>
          <button type="button" onClick={() => confirm('')}>My date is flexible</button>
          {editing && <button type="button" onClick={() => setEditing(false)}>Keep current selection</button>}
        </div>
      </div>}
    </div>
  </section>;
}
