'use client';

import { BookingDecisionAssist } from './BookingDecisionAssist';
import { trackConversion } from './ConversionEvents';
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, Send, ArrowUpRight, Heart, Building2, Trophy, Mic2, Disc3, Sparkles, Users, Plus } from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useEffect, useRef, useState } from 'react';

type FormStatus = { kind: 'idle' } | { kind: 'sending' } | { kind: 'success'; message: string; leadId?: number; emailed?: boolean } | { kind: 'error'; message: string };

const eventChoices = ['Wedding', 'Corporate event', 'Sports / Arena', 'Artist / Live Performance', 'Nightlife / Club', 'Gala / nonprofit', 'Private event', 'Other'] as const;
const choiceIcons = [Heart, Building2, Trophy, Mic2, Disc3, Sparkles, Users, Plus];
const budgetChoices = ['Prefer to discuss', 'Under $1,000', '$1,000 – $2,500', '$2,500 – $5,000', '$5,000 – $10,000', '$10,000+', 'Not sure yet'] as const;
const bookingContext = [
  ['Weddings', 'Share your date, venue, guest count, planning team, and priorities.'],
  ['Corporate', 'Include organization, event objective, audience, production environment, procurement deadline, and proposal due date.'],
  ['Live', 'Include venue, audience fit, current media, production, travel, rider, and hold process.'],
] as const;

export function AvailabilityForm({ initialEventType = '', headingAs: Heading = 'h2', presentation = 'guided' }: { initialEventType?: string; showCredentialAssets?: boolean; headingAs?: 'h1' | 'h2'; presentation?: 'guided' | 'continuous' }) {
  const [status, setStatus] = useState<FormStatus>({ kind: 'idle' });
  const [step, setStep] = useState(0);
  const [eventType, setEventType] = useState<string>(initialEventType);
  const isOrganizationEvent = eventType === 'Corporate event' || eventType === 'Gala / nonprofit';
  const submissionKeyRef = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const sendingRef = useRef(false);
  const previousStepRef = useRef(step);
  const startedAtRef = useRef<number | null>(null);


  useEffect(() => {
    try { const room=sessionStorage.getItem('djys-room'); const mapped:Record<string,string>={wedding:'Wedding',corporate:'Corporate event',arena:'Sports / Arena',live:'Artist / Live Performance',private:'Private event'}; if(!initialEventType && room && Object.hasOwn(mapped, room)) { const timer=window.setTimeout(()=>setEventType(current=>current||mapped[room]),0); return ()=>window.clearTimeout(timer) } } catch {/* Storage is optional. */}
  },[initialEventType]);

  useEffect(() => {
    const heading = formRef.current?.querySelector<HTMLElement>(`[data-form-step="${step}"] :is(h2, h3)`);
    if (heading && previousStepRef.current !== step) heading.focus();
    previousStepRef.current = step;
  }, [step]);

  useEffect(() => {
    if (presentation !== 'continuous' || status.kind !== 'error') return;
    const form = formRef.current;
    // Keep the validation message and focused field below the returning header.
    // Server errors instead receive focus in the alert itself.
    const invalid = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
    const alert = form?.querySelector<HTMLElement>('#availability-form-error');
    if (invalid) {
      const target = invalid.closest<HTMLElement>('label') ?? invalid;
      const alertTop = alert ? Number.parseFloat(window.getComputedStyle(alert).top) || 90 : 90;
      target.style.scrollMarginTop = `${alertTop + (alert?.getBoundingClientRect().height ?? 0) + 16}px`;
      target.scrollIntoView({ block: 'start', behavior: 'auto' });
      return;
    }
    alert?.focus({ preventScroll: true });
    alert?.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  }, [presentation, status]);

  const validateStep = (currentStep: number) => {
    const form = formRef.current;
    if (!form) return false;
    const fields = Array.from(form.querySelectorAll(presentation === 'continuous' ? 'input, select, textarea' : `[data-form-step="${currentStep}"] input, [data-form-step="${currentStep}"] select, [data-form-step="${currentStep}"] textarea`)) as Array<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;
    for (const field of fields) {
      if (!field.checkValidity()) {
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', 'availability-form-error');
        setStatus({ kind: 'error', message: field.name === 'eventType' ? 'Choose an event type to continue.' : field.name === 'email' ? 'Enter a valid email address so Jordan can reply.' : field.name === 'consent' ? 'Check the contact permission box to send your inquiry.' : field.name === 'firstName' ? 'Enter your first name to continue.' : field.name === 'eventDate' ? 'Choose a valid event date.' : field.name === 'guestCount' ? 'Enter a valid guest count.' : 'Check the highlighted field and try again.' });
        field.focus();
        return false;
      }
      field.removeAttribute('aria-invalid');
      if (field.getAttribute('aria-describedby') === 'availability-form-error') field.removeAttribute('aria-describedby');
    }
    if (status.kind === 'error') setStatus({ kind: 'idle' });
    return true;
  };

  const next = () => {
    if (!validateStep(step)) return;
    if(step === 0) trackConversion('booking_started');
    setStep((current) => Math.min(2, current + 1));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sendingRef.current) return;
    if (presentation === 'guided' && step < 2) { next(); return; }
    if (!validateStep(2)) return;
    sendingRef.current = true;
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus({ kind: 'sending' });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const guestRaw = String(data.get('guestCount') ?? '');
      const payload = {
        firstName: String(data.get('firstName') ?? ''),
        lastName: String(data.get('lastName') ?? ''),
        email: String(data.get('email') ?? ''),
        phone: String(data.get('phone') || '') || null,
        company: String(data.get('company') || '') || null,
        eventType: String(data.get('eventType') ?? 'Wedding'),
        eventDate: String(data.get('eventDate') || '') || null,
        venue: String(data.get('venue') || '') || null,
        city: String(data.get('city') || '') || null,
        guestCount: guestRaw ? Number(guestRaw) : null,
        budgetRange: String(data.get('budgetRange') || '') || null,
        details: [String(data.get('details') || ''), `Role: ${String(data.get('role') || 'Not supplied')}`, `Referral: ${String(data.get('referralSource') || 'Not supplied')}`].join('\n'),
        sourcePage: window.location.pathname,
        source: 'website',
        submissionKey: submissionKeyRef.current ??= Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join(''),
        referrer: document.referrer || null,
        utmSource: new URLSearchParams(window.location.search).get('utm_source'),
        utmMedium: new URLSearchParams(window.location.search).get('utm_medium'),
        utmCampaign: new URLSearchParams(window.location.search).get('utm_campaign'),
        utmContent: new URLSearchParams(window.location.search).get('utm_content'),
        consent: data.get('consent') === 'on',
        website: String(data.get('website') ?? ''),
        startedAt: startedAtRef.current,
      };
      const response = await fetch('/api/inquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload), signal: controller.signal });
      const result = await response.json().catch(() => { throw new Error('We could not confirm receipt of your request.'); }) as { message?: string; error?: string; leadId?: number; emailStatus?: string };
      if (!response.ok) throw new Error(result.error ?? 'The request could not be saved.');
      trackConversion('booking_completed');
      submissionKeyRef.current = null;
      form.reset();
      setStep(0);
      setEventType(initialEventType);
      setStatus({ kind: 'success', message: result.message ?? 'Your request was received.', leadId: typeof result.leadId === 'number' ? result.leadId : undefined, emailed: result.emailStatus === 'sent' });
    } catch (error) {
      const message = controller.signal.aborted ? 'The connection took too long. We could not confirm receipt. Please retry with the same details.' : error instanceof Error ? error.message : 'The request could not be saved.';
      setStatus({ kind: 'error', message: 'Your details are still here. ' + message });
    } finally {
      window.clearTimeout(timeout);
      sendingRef.current = false;
    }
  };

  if (presentation === 'continuous') return <section className="mh-inquiry" id="availability" aria-labelledby="availability-title">
    <Heading id="availability-title" className="sr-only">Tell us about your event</Heading>
    {status.kind === 'success' ? <div className="mh-inquiry-success" role="status"><CheckCircle2 aria-hidden="true"/><h3>Request received.</h3><p>{status.message}</p><p>DJ YS will review your date and details. Your requested date is not yet reserved. Client-portal access is only issued later, after a booking is accepted.</p>{status.leadId ? <p className="form-reference">Reference: inquiry #{status.leadId}</p> : null}<Link href={status.leadId ? `/thank-you?ref=${status.leadId}${status.emailed ? '&emailed=1' : ''}` : '/thank-you'}>View confirmation</Link><button type="button" onClick={()=>setStatus({kind:'idle'})}>Send another request <ArrowRight aria-hidden="true"/></button></div> :
    <form ref={formRef} method="post" action="/api/inquiries" onFocus={()=>{startedAtRef.current ??= Date.now()}} className="mh-inquiry-form" aria-busy={status.kind === 'sending'} onSubmit={submit} noValidate>
      {status.kind === 'error' && <div id="availability-form-error" className="mh-inquiry-error" role="alert" tabIndex={-1}><CircleAlert aria-hidden="true"/>{status.message}</div>}
      <div className="mh-input-row"><label>First name <span aria-hidden="true">*</span><input required name="firstName" autoComplete="given-name" maxLength={80} placeholder="Your first name"/></label><label>Email <span aria-hidden="true">*</span><input required type="email" name="email" autoComplete="email" maxLength={200} placeholder="you@example.com"/></label></div>
      <div className="mh-input-row"><label>Phone <span>(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={50} placeholder="Your phone number"/></label><label>Event date <span>(optional)</span><input type="date" name="eventDate"/></label></div>
      <fieldset className="mh-inquiry-choices"><legend>What are you planning? <span aria-hidden="true">*</span></legend>{eventChoices.map(choice=><label key={choice}><input required type="radio" name="eventType" value={choice} checked={eventType===choice} onChange={()=>{setEventType(choice);trackConversion('booking_started')}}/><span>{choice}</span></label>)}</fieldset>
      {!eventType && <BookingDecisionAssist onSelect={label=>setEventType(current=>current||label)} />}
      <div className="mh-input-row"><label>City <span>(optional)</span><input name="city" maxLength={160} autoComplete="address-level2" placeholder="Where are we celebrating?"/></label><label>Venue <span>(optional)</span><input name="venue" maxLength={240} placeholder="Your venue, if chosen"/></label></div>
      <div className="mh-input-row"><label>Estimated guests <span>(optional)</span><input type="number" name="guestCount" min="1" max="100000" inputMode="numeric" placeholder="About how many?"/></label><label>Budget range <span>(optional)</span><select name="budgetRange" defaultValue="Prefer to discuss">{budgetChoices.map(choice => <option key={choice} value={choice}>{choice}</option>)}</select></label></div>
      <label>Tell us about it <span>(optional)</span><textarea name="details" rows={3} maxLength={4500} placeholder={isOrganizationEvent?'Your audience, program, DJ / emcee scope and proposal deadline. Share what you know.':'The people, the music, the feeling. Tell us what matters.'}/></label>
      <details className="mh-inquiry-more" open={isOrganizationEvent}><summary>Additional details <span>Optional</span></summary><div className="mh-input-row"><label>Last name<input name="lastName" autoComplete="family-name" maxLength={80}/></label><label>Company / organization<input name="company" maxLength={160} autoComplete="organization"/></label></div><div className="mh-input-row"><label>Your role<input name="role" maxLength={160}/></label><label>How did you find DJ YS?<input name="referralSource" maxLength={160}/></label></div></details>
      <label className="mh-inquiry-consent"><input type="checkbox" name="consent" required/><span>I agree to be contacted about this event request. <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy notice</a>.</span></label>
      <noscript><p>JavaScript is required to submit this form. Open the booking form with JavaScript enabled to send your event details.</p></noscript>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/></label>
      <div className="mh-inquiry-submit"><p>Required fields are marked *. An inquiry does not reserve a date or set a price.</p><button type="submit" disabled={status.kind==='sending'}>{status.kind==='sending'?'Sending…':'Send inquiry'}<span><ArrowUpRight aria-hidden="true"/></span></button></div>
    </form>}
  </section>;

  const StepHeading = Heading === 'h1' ? 'h2' : 'h3';
  return <section className="availability-v2 refined-booking" id="availability" aria-labelledby="availability-title">
    <div className="booking-world booking-world-typographic" aria-hidden="true" />
    <div className="booking-intro">
      <p className="rh-kicker">BOOK DJ YS</p>
      <Heading id="availability-title">{Heading === 'h1' ? <>Tell us about<br />{' '}<em>the night.</em></> : <>Your date.<br /><em>Your details.</em></>}</Heading>
      <p>Start with what you know: the date, event, place, people, and the feeling you want the room to have.</p>
      <ul className="booking-context">{bookingContext.map(([title, body]) => <li key={title}><strong>{title}</strong><span>{body}</span></li>)}</ul>
      <div className="booking-human"><span>Step {step + 1} of 3</span><p>A personal availability review.<br />A clear next step.</p></div>
    </div>
    <div className="booking-form-shell">
      {status.kind === 'success' ? <div className="form-success-v2" role="status"><CheckCircle2 aria-hidden="true" /><StepHeading>Request received.</StepHeading><p>{status.message}</p><small>DJ YS will review your date and details. Your requested date is not yet reserved. Client-portal access is only issued later, after a booking is accepted.</small>{status.leadId ? <p className="form-reference">Reference: inquiry #{status.leadId}</p> : null}<Link href={status.leadId ? `/thank-you?ref=${status.leadId}${status.emailed ? '&emailed=1' : ''}` : '/thank-you'}>View confirmation</Link><button className="rh-button" type="button" onClick={() => setStatus({ kind: 'idle' })}>Send another request <ArrowRight aria-hidden="true" /></button></div> : <>
        <div className="booking-progress" aria-label={`Step ${step + 1} of 3`} aria-live="polite">{['Your event', 'Date & place', 'Contact & details'].map((label,index)=><div aria-current={step === index ? 'step' : undefined} className={step === index ? 'is-active is-current' : step > index ? 'is-active is-complete' : ''} key={label}><span>0{index+1}</span>{label}</div>)}</div>
        <form ref={formRef} method="post" action="/api/inquiries" onFocus={()=>{startedAtRef.current ??= Date.now()}} className="availability-form-v2" aria-busy={status.kind === 'sending'} onSubmit={submit} noValidate>
          {status.kind === 'error' ? <div id="availability-form-error" className="form-error" role="alert"><CircleAlert aria-hidden="true" />{status.message}</div> : null}
          <div className="form-step" data-form-step="0" hidden={step !== 0}>
            <p>First, the occasion</p><StepHeading tabIndex={-1}>What are you planning?</StepHeading>
            <fieldset className="event-choice-grid"><legend className="sr-only">Choose your event type</legend>{eventChoices.map((choice,index) => {
              const Icon = choiceIcons[index];
              return <label className="event-choice" key={choice}><input required type="radio" name="eventType" value={choice} checked={eventType === choice} onChange={() => {setEventType(choice);trackConversion('booking_started');}} /><Icon aria-hidden="true" /><span>{choice}</span><span className="choice-indicator" aria-hidden="true">{eventType === choice ? <CheckCircle2 /> : <ArrowUpRight />}</span></label>;
            })}</fieldset>
            {!eventType && step===0 && <BookingDecisionAssist onSelect={label=>setEventType(current=>current||label)} />}
            <p className="form-step-note">Every inquiry is reviewed. Sending this form does not reserve a date or set a price.</p>
          </div>
          <div className="form-step" data-form-step="1" hidden={step !== 1}>
            <p>{eventType || 'Your event'}</p><StepHeading tabIndex={-1}>Where and when?</StepHeading>
            <div className="form-row"><label>Event date <span className="field-optional">Optional</span><input type="date" name="eventDate" /></label><label>City <span className="field-optional">Optional</span><input name="city" maxLength={160} autoComplete="address-level2" placeholder="Minneapolis, MN" /></label></div>
            <label>Venue <span className="field-optional">Optional</span><input name="venue" maxLength={240} placeholder="Where are we celebrating?" /></label>
            <div className="form-row"><label>Estimated guests <span className="field-optional">Optional</span><input type="number" name="guestCount" min="1" max="100000" inputMode="numeric" placeholder="150" /></label><label>Budget range <span className="field-optional">Optional</span><select name="budgetRange" defaultValue="Prefer to discuss">{budgetChoices.map(choice => <option key={choice} value={choice}>{choice}</option>)}</select></label></div>
            <p className="form-step-note">Still figuring it out? Leave the details open. A requested date is not held or confirmed by this form.</p>
          </div>
          <div className="form-step" data-form-step="2" hidden={step !== 2}>
            <p>The start of a conversation</p><StepHeading tabIndex={-1}>How can Jordan reach you?</StepHeading>
            <div className="form-row"><label>First name<input required name="firstName" autoComplete="given-name" maxLength={80} /></label><label>Last name<input name="lastName" autoComplete="family-name" maxLength={80} /></label></div>
            <div className="form-row"><label>Email<input required type="email" name="email" autoComplete="email" maxLength={200} /></label><label>Phone <span className="field-optional">Optional</span><input name="phone" type="tel" autoComplete="tel" maxLength={50} /></label></div>
            <label>What do you have in mind?<textarea name="details" rows={3} maxLength={4500} placeholder={isOrganizationEvent ? "Event objective, DJ / emcee scope, program cues, travel or multi-day plans, and your proposal deadline. Share what you know." : "The people, the music, the feeling. Tell us what matters."} /></label>
            <details className="booking-more" open={isOrganizationEvent}><summary>Organization and referral details <span>Optional</span></summary><label>Company / organization<input name="company" maxLength={160} autoComplete="organization" /></label><div className="form-row"><label>Your role<input name="role" maxLength={160} /></label><label>How did you find DJ YS?<input name="referralSource" maxLength={160} /></label></div></details>
            <label className="consent-label"><input type="checkbox" name="consent" required /><span>I agree to be contacted about this event request. <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy notice</a>.</span></label>
          </div>
          <noscript><p>JavaScript is required to submit this form. Open the booking form with JavaScript enabled to send your event details.</p></noscript>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /></label>
          <div className="booking-form-nav">
            {step > 0 ? <button type="button" disabled={status.kind === 'sending'} onClick={() => { setStatus({kind: 'idle'}); setStep((current) => Math.max(0, current - 1)); }}><ArrowLeft aria-hidden="true" /> Back</button> : <span>Three short steps</span>}
            {step < 2 ? <button key={`continue-${step}`} type="button" onClick={next}>Continue <ArrowRight aria-hidden="true" /></button> : <button key="send" type="submit" disabled={status.kind === 'sending'}>{status.kind === 'sending' ? 'Sending…' : <>Send inquiry <Send aria-hidden="true" /></>}</button>}
          </div>
        </form>
      </>}
    </div>
  </section>;
}
