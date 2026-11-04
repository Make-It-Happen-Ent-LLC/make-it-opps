'use client';

import { CheckCircle2, CircleAlert } from 'lucide-react';
import { type FormEvent, useRef, useState } from 'react';

export function GuestListForm({ showId, capacityReached = false }: { showId: number; capacityReached?: boolean }) {
  const [status, setStatus] = useState<{ kind: 'idle' | 'sending' | 'success' | 'error'; message?: string }>({ kind: 'idle' });
  const sendingRef = useRef(false);
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sendingRef.current) return;
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      const invalid = form.querySelector<HTMLInputElement>(':invalid');
      invalid?.setAttribute('aria-invalid', 'true');
      invalid?.setAttribute('aria-describedby', 'guest-list-error');
      setStatus({ kind: 'error', message: 'Complete the required fields before joining the guest list.' });
      invalid?.focus();
      return;
    }
    const data = new FormData(form);
    sendingRef.current = true;
    setStatus({ kind: 'sending' });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('/api/guest-list', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ showId, name: String(data.get('name') ?? ''), email: String(data.get('email') ?? ''), phone: String(data.get('phone') || '') || null, partySize: Number(data.get('partySize') ?? 1), consent: data.get('consent') === 'on', website: String(data.get('website') ?? '') }), signal: controller.signal });
      const result = await response.json().catch(() => null) as { message?: string; error?: string } | null;
      if (!response.ok) throw new Error(result?.error ?? 'The guest-list request could not be saved.');
      form.reset();
      setStatus({ kind: 'success', message: result?.message ?? 'Guest-list request confirmed.' });
    } catch (error) { setStatus({ kind: 'error', message: controller.signal.aborted ? 'The request took too long. Your details are still here; please try again.' : error instanceof Error ? error.message : 'The guest-list request could not be saved.' }); }
    finally { window.clearTimeout(timeout); sendingRef.current = false; }
  };
  if (capacityReached) return <div className="guest-form-state" role="status"><CircleAlert aria-hidden="true" /><h2>Guest list full.</h2><p>Capacity has been reached for this event.</p></div>;
  if (status.kind === 'success') return <div className="guest-form-state" role="status"><CheckCircle2 aria-hidden="true" /><h2>You are on the list.</h2><p>{status.message}</p></div>;
  return <form className="guest-list-form" onSubmit={submit} noValidate aria-busy={status.kind === 'sending'} onInput={(event) => { const target = event.target; if (target instanceof HTMLInputElement && target.checkValidity()) { target.removeAttribute('aria-invalid'); target.removeAttribute('aria-describedby'); } }}>{status.kind === 'error' ? <div id="guest-list-error" className="form-error" role="alert"><CircleAlert aria-hidden="true" />{status.message}</div> : null}<label>Name<input name="name" required maxLength={160} autoComplete="name" /></label><label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label><div className="form-row"><label>Phone<input name="phone" type="tel" maxLength={50} autoComplete="tel" /></label><label>Party size<input name="partySize" type="number" min="1" max="12" defaultValue="1" required /></label></div><label className="consent-label"><input name="consent" type="checkbox" required /><span>I agree to event-specific guest-list communication and understand entry remains subject to venue rules and capacity.</span></label><label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label><button className="button primary" type="submit" disabled={status.kind === 'sending'}>{status.kind === 'sending' ? 'Saving…' : 'Join guest list'}</button></form>;
}
