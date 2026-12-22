'use client';

import { defineRegistry, JSONUIProvider, Renderer } from '@json-render/react';
import { ArrowUpRight } from 'lucide-react';
import { type FormEvent, type ReactNode, createContext, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { trackConversion } from './ConversionEvents';
import { dateInCentralTime, destinationBooking, type DestinationBookingVariant } from '../../lib/destination-booking';
import { allowedInquiryEvent, buildProgressiveInquirySpec, compactInquiryCatalog, inquiryEvents, inquirySubmissionKey, prepareCompactInquiry, type CompactInquiryProfile, type InquiryEvent } from '../../lib/compact-inquiry-spec';
import { BookingDecisionAssist } from './BookingDecisionAssist';
import { progressiveInquiryProfile, conciergeStepError, type ConciergeStep } from '../../lib/progressive-inquiry';
import s from './DestinationBooking.module.css';

const Flow = createContext<{step:ConciergeStep; event?:InquiryEvent; setEvent:(value:InquiryEvent)=>void; setDate:(date:string)=>void; setVenue:(venue:string)=>void}>({step:1,setEvent:()=>{},setDate:()=>{},setVenue:()=>{}});
function StepField({step,children}: {step:ConciergeStep;children:ReactNode}) {
  const flow=useContext(Flow);
  return <div hidden={flow.step!==step} className={s.stepField}>{children}</div>;
}
function ExperienceChoices() {
  const flow=useContext(Flow);
  return <div className={s.experienceChoices}><div className={s.optionGrid} role="group" aria-label="Event type">{inquiryEvents.map(value=> <label key={value} className={s.optionCard} data-selected={flow.event===value}><input type="radio" name="eventType" required value={value} checked={flow.event===value} onChange={()=>flow.setEvent(value)}/><span>{value}</span></label>)}</div><BookingDecisionAssist onSelect={label=>{const event=allowedInquiryEvent(label);if(event)flow.setEvent(event)}} /></div>;
}

function DateField({ label }: {label:string}) {
  const flow=useContext(Flow);
  const [date,setDate] = useState('');
  const [flexible,setFlexible] = useState(false);
  const dateInput = useRef<HTMLInputElement>(null);
  const min = useRef('');
  useEffect(() => {
    min.current = dateInCentralTime();
    if(dateInput.current) dateInput.current.min = min.current;
  },[]);
  return <div className={s.dateGroup}>
    <label className={s.field}><span>{label} <small>Optional</small></span>
      <input name="eventDate" type="date" ref={dateInput} value={date} onChange={e => {setDate(e.currentTarget.value);flow.setDate(e.currentTarget.value);setFlexible(false)}} />
    </label>
    <button className={s.flexible} aria-pressed={flexible} type="button" onClick={() => {setDate('');flow.setDate('');setFlexible(true)}}><svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none"><path d={flexible ? 'm3 8 3 3 7-7' : 'M4 3v7h8m-3-3 3 3-3 3'} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg> Date flexible</button>
  </div>;
}

const { registry } = defineRegistry(compactInquiryCatalog,{
  components:{
    Fields:({children}) => <div className={s.fields}>{children}</div>,
    EventBadge:({props}) => <StepField step={1}><div className={s.badge}><span aria-hidden="true" />{props.event}</div></StepField>,
    EventSelect:() => <StepField step={1}><ExperienceChoices/></StepField>,
    DateField:({props}) => <StepField step={2}><DateField label={props.label}/></StepField>,
    FormatSelect:({props}) => <StepField step={2}><label className={s.field}><span>{props.label} <small>Optional</small></span><select name="format" key={props.label} defaultValue=""><option value="">Still deciding</option>{props.options.map(value => <option key={value}>{value}</option>)}</select></label></StepField>,
    ContactFields:() => <StepField step={3}><div className={s.contact}>
      <label className={s.field}><span>First name <small>Required</small></span><input autoComplete="given-name" maxLength={80} name="firstName" placeholder="Your first name" required /></label>
      <label className={s.field}><span>Email <small>Required</small></span><input autoComplete="email" maxLength={200} name="email" placeholder="you@example.com" type="email" required /></label>
    </div></StepField>,
    OptionalDetails:({props}) => <StepField step={2}><details className={s.details}><summary>Add venue or details <small>Optional</small></summary><div className={s.detailsBody}>
      <label className={s.field}><span>{props.venueLabel}</span><input maxLength={240} name="venue" placeholder={props.venuePlaceholder} /></label>
      <label className={s.field}><span>{props.detailsLabel}</span><textarea maxLength={4500} name="details" placeholder={props.detailsPlaceholder} rows={3} /></label>
    </div></details></StepField>,
    Consent:() => <StepField step={3}><label className={s.consent}><input name="consent" required type="checkbox"/><span>DJ YS may contact me about this request. <a href="/privacy" target="_blank" rel="noopener noreferrer">Privacy notice</a>.</span></label></StepField>,
  },
});

const publicProfile = { kicker:'Book DJ YS', title:'Make it happen.', description:'Tell Jordan what you’re planning. A date helps if you have one, but you can start without it.', dateLabel:'Event date', intentLabel:'Event type', formats:[], venueLabel:'Where is it happening?', venuePlaceholder:'Venue or city, if you know it', detailsLabel:'What should Jordan know?', detailsPlaceholder:'Tell us what you’re planning.' } satisfies CompactInquiryProfile & { kicker:string; title:string; description:string };

const introductions: Record<DestinationBookingVariant,{title:string;description:string}> = {
  corporate:{title:'Tell us the brief.',description:'Planning a launch, awards night, or company party? Start with the date or tell Jordan what’s taking shape.'},
  weddings:{title:'Let’s talk dates.',description:'Share a date if you have one. If you’re choosing a venue, you can still get the conversation started.'},
  sports:{title:'Let’s talk game day.',description:'Send the game or series date if it’s set. Jordan can review your schedule and game-presentation cues.'},
  live:{title:'Tell us about the show.',description:'Share the date or what’s taking shape: a club set, an opening slot, or artist support.'},
};
type Status = { kind: 'idle' | 'sending' } | {kind:'error'|'success'; message:string };
const subscribeHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function CompactPublicInquiry({ variant = 'public', anchor = 'availability', initialEventType }: { variant?:DestinationBookingVariant | 'public'; anchor?:string; initialEventType?:string }) {
  const approvedInitial = allowedInquiryEvent(initialEventType);
  const [selected,setSelected]=useState<InquiryEvent|undefined>(approvedInitial);
  const [step,setStep]=useState<ConciergeStep>(1);
  const [briefDate,setBriefDate]=useState('');
  const [briefVenue,setBriefVenue]=useState('');
  const base = variant === 'public' ? publicProfile : destinationBooking[variant];
  const profile = useMemo(() => ({...base,...progressiveInquiryProfile(base,selected)}),[base,selected]);
  const copy = variant === 'public' ? publicProfile : introductions[variant];
  const spec = useMemo(() => buildProgressiveInquirySpec(profile), [profile]);
  const flow = useMemo(()=>({step,event:profile.eventType??selected,setEvent:setSelected,setDate:setBriefDate,setVenue:setBriefVenue}),[step,profile.eventType,selected]);
  const stepHeadingRef=useRef<HTMLHeadingElement>(null);
  const heading = useId();
  const noteId = useId();
  const errorRef = useRef<HTMLParagraphElement>(null);
  const submittedRef = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const startedAt = useRef<number|null>(null);
  const prior = useRef<{fingerprint:string;key:string}|null>(null);
  const controllerRef = useRef<AbortController|null>(null);
  const [status,setStatus]=useState<Status>({kind:'idle'});
  const hydrated = useSyncExternalStore(subscribeHydration, clientSnapshot, serverSnapshot);
  useEffect(() => () => {controllerRef.current?.abort()},[]);
  useEffect(() => {
    if (status.kind === 'error') errorRef.current?.focus();
    if (status.kind === 'success') submittedRef.current?.focus();
  },[status.kind]);

  function begin() {
    if (startedAt.current !== null) return;
    startedAt.current = Date.now();
  }
  function changeStep(next:ConciergeStep) {
    setStatus({kind:'idle'});
    setStep(next);
    requestAnimationFrame(()=>stepHeadingRef.current?.focus());
  }
  function advance(form:HTMLFormElement) {
    const error=conciergeStepError(step,new FormData(form),profile,dateInCentralTime());
    if(error) {setStatus({kind:'error',message:error});return;}
    if(step<3) changeStep((step+1) as ConciergeStep);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hydrated || pending.current) return;
    const form = event.currentTarget;
    if(step<3){advance(form);return;}
    if(!form.reportValidity())return;
    const payload = prepareCompactInquiry(new FormData(form),profile,{
      sourcePage:window.location.pathname, referrer:document.referrer, search:window.location.search,
      startedAt:startedAt.current, today:dateInCentralTime(),
    });
    if (!payload) {
      setStatus({kind:'error',message:'Check your name, email, and contact permission. You can also leave the date blank.'});
      return;
    }
    pending.current = true;
    setStatus({kind:'sending'});
    const controller=new AbortController();
    controllerRef.current=controller;
    const timer=window.setTimeout(() => controller.abort(),20000);
    try {
      const fingerprint=JSON.stringify(payload);
      if (!prior.current) trackConversion('booking_started');
      prior.current=inquirySubmissionKey(prior.current,fingerprint,()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''));
      const response = await fetch('/api/inquiries',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...payload,submissionKey:prior.current.key}),signal:controller.signal});
      const result:unknown=await response.json();
      if (!response.ok || !result || typeof result !== 'object' || !('ok' in result) || result.ok !== true || !('leadId' in result) || !(typeof result.leadId === 'number' && Number.isSafeInteger(result.leadId) && result.leadId > 0)) throw new Error('No durable receipt');
      trackConversion('booking_completed');
      prior.current=null;
      startedAt.current=null;
      setStatus({kind:'success',message:'Jordan will review your request and contact you. Your date is not reserved.'});
    } catch {
      setStatus({kind:'error',message:'We couldn’t confirm receipt. Your details are still here; retry with the same details.'});
    } finally {
      window.clearTimeout(timer);
      controllerRef.current=null;
      pending.current=false;
    }
  }

  return <section id={anchor} className={s.section} data-booking-variant={variant} aria-labelledby={heading}>
    <div className={s.intro}>
      <p className={s.kicker}><span aria-hidden="true"/> {profile.kicker}</p>
      <h2 id={heading}>{copy.title}</h2>
      <p className={s.description}>{copy.description}</p>
      <p id={noteId} className={s.note}>An inquiry doesn’t reserve a date.</p>
      <div className={s.brief} aria-label="Live event brief">
        <div className={s.briefHeader}><span>Live event brief</span><span>0{step} / 03</span></div>
        <dl><div><dt>Experience</dt><dd>{profile.eventType??selected??'Not selected'}</dd></div><div><dt>Date</dt><dd>{briefDate||'Flexible / TBD'}</dd></div><div><dt>Location</dt><dd>{briefVenue||'Minneapolis / St. Paul'}</dd></div></dl>
      </div>
    </div>
    {status.kind === 'success' ? <div className={s.panel} ref={submittedRef} role="status" tabIndex={-1}><h3>Request received.</h3><p>{status.message}</p></div> : spec ?
      <form className={s.panel} method="post" action="/api/inquiries" onFocus={begin} onSubmit={submit} noValidate onChange={event=>{const field: EventTarget=event.target;if(field instanceof HTMLInputElement && field.name==='venue')setBriefVenue(field.value);}} aria-busy={status.kind === 'sending'} aria-describedby={noteId}>
        {status.kind === 'error' && <p className={s.error} ref={errorRef} role="alert" tabIndex={-1}>{status.message}</p>}
        <fieldset className={s.controls} disabled={!hydrated || status.kind === 'sending'}>
          <legend className={s.sr}>Event request</legend>
          <div className={s.progress} aria-label="Inquiry progress">{(['Experience','Event details','Contact'] as const).map((label,index)=><span key={label} aria-current={step===index+1?'step':undefined} data-done={step>index+1}>{String(index+1).padStart(2,'0')} · {label}</span>)}</div>
          <h3 ref={stepHeadingRef} tabIndex={-1} className={s.stepHeading}>{step===1?'What are we making happen?':step===2?'Tell us about the event.':'Where can Jordan reach you?'}</h3>
          <Flow.Provider value={flow}><JSONUIProvider registry={registry}><Renderer spec={spec} registry={registry}/></JSONUIProvider></Flow.Provider>
          <label className={s.honey} aria-hidden="true">Leave blank<input name="website" tabIndex={-1} autoComplete="off"/></label>
          <div className={s.stepActions}>
            {step>1&&<button type="button" className={s.back} onClick={()=>changeStep((step-1) as ConciergeStep)}>← Back</button>}
            <button className={s.submit} type="submit">{status.kind === 'sending' ? 'Sending…' : step===3 ? 'Send inquiry' : step===1 ? 'Continue to event details' : 'Continue to contact'} <span><ArrowUpRight aria-hidden="true" /></span></button>
          </div>
        </fieldset>
        <noscript><p>Enable JavaScript to send an inquiry.</p></noscript>
      </form> : <p className={s.panel}>The inquiry form is unavailable. Please refresh and try again.</p>}
  </section>;
}

export function DestinationBooking({ variant }: {variant:DestinationBookingVariant}) {
  return <CompactPublicInquiry variant={variant} anchor="booking-dates"/>;
}
