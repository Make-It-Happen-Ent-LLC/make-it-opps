'use client';

import { FlagshipPlanner } from './FlagshipPlanner';
import { ProducerRider } from './ProducerRider';
import { bookingDraftKey, parseEventLine, readBookingDraft, splitContactName, type BookingDraft, type QuickFill } from '@/lib/flagship-planner';
import { trackConversion } from './ConversionEvents';
import { ArrowLeft, ArrowRight, CheckCircle2, CircleAlert, Send, ArrowUpRight, Heart, Building2, Trophy, Mic2, Users, Newspaper } from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useEffect, useRef, useState } from 'react';

type FormStatus = { kind: 'idle' } | { kind: 'sending' } | { kind: 'success'; message: string } | { kind: 'error'; message: string };

const eventChoices = ['Wedding', 'Corporate event', 'Sports / Arena', 'Artist / Live Performance', 'Private event', 'Press / Media'] as const;
const labels = ['Wedding', 'Corporate', 'Sports & Arena', 'Artists & Live', 'Private Celebration', 'Press / Media'] as const;
const choiceIcons = [Heart, Building2, Trophy, Mic2, Users, Newspaper];

export function AvailabilityForm({ initialEventType = '', headingAs: Heading = 'h2', presentation = 'guided', aiSuggestionsEnabled = false }: { initialEventType?: string; showCredentialAssets?: boolean; headingAs?: 'h1' | 'h2'; presentation?: 'guided' | 'continuous'; aiSuggestionsEnabled?: boolean }) {
  const [status, setStatus] = useState<FormStatus>({ kind: 'idle' });
  const [step, setStep] = useState(initialEventType ? 1 : 0);
  const normalizedEvent = initialEventType === 'Other' ? 'Press / Media' : initialEventType;
  const [eventType, setEventType] = useState<string>(normalizedEvent);
  const [draft,setDraft]=useState<BookingDraft>(()=>readBookingDraft(null));
  const [line,setLine]=useState('');
  const [fillNotice,setFillNotice]=useState('');
  const [fillPending,setFillPending]=useState(false);
  const [submittedType,setSubmittedType]=useState('');
  const draftContext=useRef(false);
  const stepNow=useRef(step);
  const syncDraft = (next: BookingDraft) => {
    setDraft(next);
    try { sessionStorage.setItem(bookingDraftKey,JSON.stringify(next)); } catch { /* Optional storage. */ }
  };
  useEffect(()=>{
    const restore=()=>{
      try {
        const next=readBookingDraft(sessionStorage.getItem(bookingDraftKey));
        // An explicit booking entry point wins over the draft's earlier category.
        const match=!normalizedEvent || normalizedEvent===next.event;
        setDraft(match?next:{...next,event:normalizedEvent,step:1,sonicBlueprint:undefined,vibes:[]});
        setEventType(normalizedEvent||next.event);
        setStep(match ? next.step || (normalizedEvent?1:0) : 1);
        draftContext.current=true;
      } catch { draftContext.current=true; }
    };
    restore();
    window.addEventListener('djys-blueprint-updated',restore);
    return()=>window.removeEventListener('djys-blueprint-updated',restore);
  },[normalizedEvent]);
  const transition = (value: number, event = eventType, next = draft) => {
    setStep(value);
    stepNow.current=value;
    const changed=next.sonicBlueprint && next.sonicBlueprint.event!==event;
    if(draftContext.current)syncDraft({...next,step:value,event,sonicBlueprint:changed?undefined:next.sonicBlueprint});
  };
  async function quickFill() {
    const source=line.trim();
    if(!source || fillPending)return;
    setFillPending(true);
    try {
      let result: QuickFill;
      try {
        const response=await fetch('/api/flagship-planner/quick-fill',{method:'POST',headers:{'Content-Type':'text/plain'},body:source,signal:AbortSignal.timeout(5000)});
        result=response.ok ? await response.json() as QuickFill : parseEventLine(source);
      } catch { result=parseEventLine(source); }
      const next={...draft,date:result.date??draft.date,flexible:result.date?false:draft.flexible,venue:result.venue??draft.venue,
        guests:result.guests?String(result.guests):draft.guests,vibes:result.vibes.length?result.vibes:draft.vibes};
      const event=result.event??eventType;
      setEventType(event);
      transition(event ? Math.max(1,stepNow.current) : 0,event,next);
      setFillNotice(result.date||result.venue||result.guests||result.event||result.vibes.length?'Matched details added. Please check them before continuing.':'No details matched. You can enter them yourself.');
    } finally { setFillPending(false); }
  }
  const isOrganizationEvent = eventType === 'Corporate event' || eventType === 'Gala / nonprofit';
  const submissionKeyRef = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const previousStatusRef = useRef(status.kind);
  const sendingRef = useRef(false);
  const previousStepRef = useRef(step);
  const bookingStartedRef = useRef(false);
  const trackStart = () => { if (!bookingStartedRef.current) { bookingStartedRef.current = true; trackConversion('booking_started'); } };
  const startedAtRef = useRef<number | null>(null);




  useEffect(() => {
    const heading = formRef.current?.querySelector<HTMLElement>(`[data-form-step="${step}"] h3`);
    if (heading && previousStepRef.current !== step) heading.focus();
    previousStepRef.current = step;
    stepNow.current=step;
  }, [step]);

  useEffect(() => {
    if (status.kind !== 'error') return;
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
    alert?.scrollIntoView({ block: 'start', behavior: 'auto' });
  }, [presentation, status]);

  useEffect(() => {
    let target: HTMLElement | null = null;
    if (status.kind === 'success') target = confirmationRef.current;
    else if (previousStatusRef.current === 'success' && status.kind === 'idle') {
      target = formRef.current?.querySelector<HTMLElement>(presentation === 'continuous' ? 'input[name="firstName"]' : `[data-form-step="${step}"]:not([hidden]) h3`) ?? null;
    }
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start', behavior: 'auto' });
    }
    previousStatusRef.current = status.kind;
  }, [presentation, status.kind, step]);

  const validateStep = (currentStep: number) => {
    const form = formRef.current;
    if (!form) return false;
    const fields = Array.from(form.querySelectorAll(presentation === 'continuous' ? 'input, select, textarea' : `[data-form-step="${currentStep}"] input, [data-form-step="${currentStep}"] select, [data-form-step="${currentStep}"] textarea`)) as Array<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;
    for (const field of fields) {
      if (!field.checkValidity() || (field.name==='fullName' && !field.value.trim())) {
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', 'availability-form-error');
        setStatus({ kind: 'error', message: field.name === 'eventType' ? 'Choose an event type to continue.' : field.name === 'email' ? 'Enter a valid email address so Jordan can reply.' : field.name === 'consent' ? 'Check the contact permission box to send your inquiry.' : (field.name === 'firstName' || field.name === 'fullName') ? 'Enter your name to continue.' : field.name==='eventDate' ? 'Choose a date or mark it flexible.' : 'Check the highlighted field and try again.' });
        field.closest('details')?.setAttribute('open','');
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
    if(step === 0) trackStart();
    transition(Math.min(2, step + 1));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sendingRef.current) return;
    if (presentation === 'guided' && step < 2) { if(step===1)next(); return; }
    if (!validateStep(2)) return;
    sendingRef.current = true;
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus({ kind: 'sending' });
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const guestRaw = String(data.get('guestCount') ?? '');
      const typedName = data.get('fullName');
      const name = typeof typedName==='string' ? splitContactName(typedName) : {firstName: String(data.get('firstName') ?? ''),lastName: String(data.get('lastName') ?? '')};
      const payload = {
        ...name,
        email: String(data.get('email') ?? ''),
        phone: String(data.get('phone') || '') || null,
        company: String(data.get('company') || '') || null,
        eventType: eventType || String(data.get('eventType') || ''),
        dateFlexible: presentation==='guided' ? draft.flexible : undefined,
        sonicBlueprint: draft.sonicBlueprint?.event===eventType ? draft.sonicBlueprint : undefined,
        eventDate: presentation==='guided' && draft.flexible ? null : String(data.get('eventDate') || '') || null,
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
      const result = await response.json().catch(() => { throw new Error('We could not confirm receipt of your request.'); }) as { message?: string; error?: string };
      if (!response.ok) throw new Error(result.error ?? 'The request could not be saved.');
      trackConversion('booking_completed');
      submissionKeyRef.current = null;
      form.reset();
      setSubmittedType(eventType);
      setStep(normalizedEvent?1:0);
      setEventType(normalizedEvent);
      setDraft(readBookingDraft(null));
      setLine('');
      setFillNotice('');
      startedAtRef.current=null;
      bookingStartedRef.current=false;
      try{sessionStorage.removeItem(bookingDraftKey);}catch{/* Optional storage. */}
      setStatus({ kind: 'success', message: result.message ?? 'Your request was received.' });
    } catch (error) {
      const message = controller.signal.aborted ? 'The connection took too long. We could not confirm receipt. Please retry with the same details.' : (error instanceof Error ? error.message : 'The request could not be saved. Please try again.');
      setStatus({ kind: 'error', message: 'Your details are still here. ' + message });
    } finally {
      window.clearTimeout(timeout);
      sendingRef.current = false;
    }
  };

  const canDownloadRider=['Corporate event','Sports / Arena','Press / Media'].includes(submittedType);
  if (presentation === 'continuous') return <section className="mh-inquiry" id="availability" aria-labelledby="availability-title">
    <Heading id="availability-title" className="sr-only">Tell us about your event</Heading>
    {status.kind === 'success' ? <div ref={confirmationRef} className="mh-inquiry-success" role="status" tabIndex={-1}><CheckCircle2 aria-hidden="true"/><h3>Request received.</h3><p>{status.message}</p><p>DJ YS will review your date and details. Your requested date is not yet reserved. Client-portal access is only issued later, after a booking is accepted.</p>{canDownloadRider&&<ProducerRider/>}<Link href="/thank-you">View confirmation</Link><button type="button" onClick={()=>setStatus({kind:'idle'})}>Send another request <ArrowRight aria-hidden="true"/></button></div> :
    <form ref={formRef} method="post" action="/api/inquiries" onFocus={()=>{startedAtRef.current ??= Date.now()}} className="mh-inquiry-form" aria-busy={status.kind === 'sending'} onSubmit={submit} noValidate>
      {status.kind === 'error' && <div id="availability-form-error" className="mh-inquiry-error" role="alert" tabIndex={-1}><CircleAlert aria-hidden="true"/>{status.message}</div>}
      <div className="mh-input-row"><label>First name <span aria-hidden="true">*</span><input required name="firstName" autoComplete="given-name" maxLength={80} placeholder="Your first name"/></label><label>Email <span aria-hidden="true">*</span><input required type="email" inputMode="email" name="email" autoComplete="email" maxLength={200} placeholder="you@example.com"/></label></div>
      <div className="mh-input-row"><label>Phone <span>(optional)</span><input name="phone" type="tel" autoComplete="tel" maxLength={50} placeholder="Your phone number"/></label><label>Event date <span>(optional)</span><input type="date" name="eventDate"/></label></div>
      <fieldset className="mh-inquiry-choices"><legend>What are you planning? <span aria-hidden="true">*</span></legend>{eventChoices.map(choice=><label key={choice}><input required type="radio" name="eventType" value={choice} checked={eventType===choice} onChange={()=>{setEventType(choice);trackStart();}}/><span>{labels[eventChoices.indexOf(choice)]}</span></label>)}</fieldset>
      <div className="mh-input-row"><label>City <span>(optional)</span><input name="city" maxLength={160} autoComplete="address-level2" placeholder="Where are we celebrating?"/></label><label>Venue <span>(optional)</span><input name="venue" maxLength={240} placeholder="Your venue, if chosen"/></label></div>
      <div className="mh-input-row"><label>Estimated guests <span>(optional)</span><input type="number" name="guestCount" min="1" max="100000" inputMode="numeric" placeholder="About how many?"/></label><label>Budget range <span>(optional)</span><input name="budgetRange" maxLength={120} placeholder="Budget range (optional)"/></label></div>
      <label>Tell us about it <span>(optional)</span><textarea name="details" rows={3} maxLength={4500} placeholder={isOrganizationEvent?'Your audience, program, DJ / emcee scope and proposal deadline. Share what you know.':'The people, the music, the feeling. Tell us what matters.'}/></label>
      <details className="mh-inquiry-more" open={isOrganizationEvent}><summary>Additional details <span>Optional</span></summary><div className="mh-input-row"><label>Last name <span className="field-optional">Optional</span><input name="lastName" autoComplete="family-name" maxLength={80}/></label><label>Company / organization<input name="company" maxLength={160} autoComplete="organization"/></label></div><div className="mh-input-row"><label>Your role<input name="role" maxLength={160}/></label><label>How did you find DJ YS?<input name="referralSource" maxLength={160}/></label></div></details>
      <label className="mh-inquiry-consent"><input type="checkbox" name="consent" required/><span>I agree to be contacted about this event request. <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy notice</a>.</span></label>
      <noscript><p>JavaScript is required to submit this form. Open the booking form with JavaScript enabled to send your event details.</p></noscript>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"/></label>
      <div className="mh-inquiry-submit"><p>Required fields are marked *. An inquiry does not reserve a date or set a price.</p><button type="submit" disabled={status.kind==='sending'}>{status.kind==='sending'?'Sending…':'Send inquiry'}<span><ArrowUpRight aria-hidden="true"/></span></button></div>
    </form>}
  </section>;

  return <section className="availability-v2 refined-booking flagship-booking" id="availability" aria-labelledby="availability-title">
    <div className="booking-world booking-world-typographic" aria-hidden="true" />
    <div className="booking-intro">
      <p className="rh-kicker">BOOK DJ YS</p>
      <Heading id="availability-title">{Heading === 'h1' ? <>Let’s make<br />{' '}<em>it happen.</em></> : <>Your date.<br />{' '}<em>Your details.</em></>}</Heading>
      <p>Share your date, event and a way to reach you. The details can still be taking shape.</p>
      <div className="booking-human"><span>Step {step + 1} of 3</span><p>A personal availability review.<br />A clear next step.</p></div>
    </div>
    <div className="booking-form-shell">
      {status.kind === 'success' ? <div ref={confirmationRef} className="form-success-v2" role="status" tabIndex={-1}><CheckCircle2 aria-hidden="true" /><h3>Request received.</h3><p>{status.message}</p><small>DJ YS will review your date and details. Your requested date is not yet reserved. Client-portal access is only issued later, after a booking is accepted.</small>{canDownloadRider&&<ProducerRider/>}<Link href="/thank-you">View confirmation</Link><button className="rh-button" type="button" onClick={() => setStatus({ kind: 'idle' })}>Send another request <ArrowRight aria-hidden="true" /></button></div> : <>
        <FlagshipPlanner aiSuggestionsEnabled={aiSuggestionsEnabled} />
        <form className="flagship-quick-fill" onSubmit={e=>{e.preventDefault();void quickFill();}}><label>Describe your event in one line<input value={line} onChange={e=>setLine(e.target.value)} maxLength={280} placeholder="Oct 17 at Machine Shop, 180 guests, R&B + House" /></label><button type="submit" disabled={fillPending||!line.trim()}>{fillPending?'Matching…':'Quick fill'}</button><p role="status">{fillNotice}</p></form>
        <div className="booking-progress"  aria-label={`Step ${step + 1} of 3`} aria-live="polite">{['Your event', 'Date & place', 'Contact & details'].map((label,index)=><div aria-current={step === index ? 'step' : undefined} className={step === index ? 'is-active is-current' : step > index ? 'is-active is-complete' : ''} key={label}><span>0{index+1}</span>{label}</div>)}</div>
        <form ref={formRef} method="post" action="/api/inquiries" onFocus={()=>{startedAtRef.current ??= Date.now()}} className="availability-form-v2" aria-busy={status.kind === 'sending'} onSubmit={submit} noValidate>
          {status.kind === 'error' ? <div id="availability-form-error" className="form-error" role="alert" tabIndex={-1}><CircleAlert aria-hidden="true" />{status.message}</div> : null}
          <div className="form-step" data-form-step="0" hidden={step !== 0}>
            <p>First, the occasion</p><h3 tabIndex={-1}>What are you planning?</h3>
            <div className="event-choice-grid" role="group" aria-label="Choose your event type">{eventChoices.map((choice,index) => {
              const Icon = choiceIcons[index];
              return <button type="button" className="event-choice" key={choice} aria-pressed={eventType===choice} onClick={()=>{setEventType(choice);trackStart();transition(1,choice);}}><Icon aria-hidden="true" strokeWidth={1.5}/><span>{labels[index]}</span><span className="choice-indicator" aria-hidden="true">{eventType === choice ? <CheckCircle2 /> : <ArrowUpRight />}</span></button>;
            })}</div>
            <p className="form-step-note">Every inquiry is reviewed. Sending this form does not reserve a date or set a price.</p>
          </div>
          <div className="form-step" data-form-step="1" hidden={step !== 1}>
            <p>{eventType || 'Your event'}</p><h3 tabIndex={-1}>Where and when?</h3>
            <label>Event date<input type="date" name="eventDate" required={!draft.flexible} disabled={draft.flexible} value={draft.date} onChange={e=>syncDraft({...draft,date:e.target.value})}/></label>
            <label className="consent-label"><input type="checkbox" checked={draft.flexible} onChange={e=>syncDraft({...draft,flexible:e.target.checked})}/><span>My date is flexible</span></label>
            <label>Venue or city<input name="venue" maxLength={240} value={draft.venue} onChange={e=>syncDraft({...draft,venue:e.target.value})} placeholder="Where are we celebrating?" /></label>
            <details className="booking-more" open={undefined}><summary>Estimated guests, organization and budget <span>Optional</span></summary>
              <label>Estimated guests <span className="field-optional">Optional</span><input type="number" name="guestCount" min="1" max="100000" inputMode="numeric" value={draft.guests} onChange={e=>syncDraft({...draft,guests:e.target.value})}/></label>
              <label>Organization <span className="field-optional">Optional</span><input name="company" maxLength={160} autoComplete="organization" value={draft.organization} onChange={e=>syncDraft({...draft,organization:e.target.value})}/></label>
              <label>Budget range (optional)<input name="budgetRange" maxLength={120} value={draft.budget} onChange={e=>syncDraft({...draft,budget:e.target.value})}/></label>
            </details>
            {draft.vibes.length>0&&<p>Music direction: {draft.vibes.join(' · ')}</p>}
            <p className="form-step-note">Still figuring it out? Leave the details open. A requested date is not held or confirmed by this form.</p>
          </div>
          <div className="form-step" data-form-step="2" hidden={step !== 2}>
            <p>The start of a conversation</p><h3 tabIndex={-1}>How can Jordan reach you?</h3>
            <label>Full name<input required name="fullName" autoComplete="name" maxLength={161} /></label>
            <label>Email<input required type="email" inputMode="email" name="email" autoComplete="email" maxLength={200} /></label>
            <label>Phone <span className="field-optional">Optional</span><input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={50} /></label>
            <label>Notes <span className="field-optional">Optional</span><textarea name="details" rows={3} maxLength={4500} placeholder={isOrganizationEvent ? "What should the production team know?" : "The people, the music, the feeling."} /></label>
            {draft.sonicBlueprint && draft.sonicBlueprint.event===eventType && <aside className="flagship-inquiry-blueprint"><p>Your sonic blueprint will be included with this inquiry.</p><button type="button" onClick={()=>syncDraft({...draft,sonicBlueprint:undefined})}>Remove blueprint</button></aside>}
            <label className="consent-label"><input type="checkbox" name="consent" required /><span>I agree to be contacted about this event request. <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy notice</a>.</span></label>
          </div>
          <noscript><p>JavaScript is required to submit this form. Open the booking form with JavaScript enabled to send your event details.</p></noscript>
      <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /></label>
          <div className="booking-form-nav">
            {step > 0 ? <button type="button" disabled={status.kind === 'sending'} onClick={() => { setStatus({kind: 'idle'}); transition(Math.max(0, step - 1)); }}><ArrowLeft aria-hidden="true" /> Back</button> : <span>Three short steps</span>}
            {step===1 ? <button type="button" onClick={next}>Continue <ArrowRight aria-hidden="true" /></button> : step===2 ? <button key="send" type="submit" disabled={status.kind === 'sending'}>{status.kind === 'sending' ? <><span className="flagship-spinner" aria-hidden="true"/> Sending…</> : <>Send inquiry <Send aria-hidden="true" /></>}</button> : null}
          </div>
          {step===2&&<p>Jordan reviews availability personally. No deposit required to inquire.</p>}
        </form>
      </>}
    </div>
  </section>;
}
