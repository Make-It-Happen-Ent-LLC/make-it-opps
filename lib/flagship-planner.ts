export const vibes = ['90s R&B', 'House', 'Hip-Hop', 'Top 40', 'Motown / Funk', 'Zero line dances'] as const;
export type Vibe = typeof vibes[number];
export const plannerTypes = ['Wedding', 'Corporate event', 'Sports / Arena', 'Artist / Live Performance', 'Private event', 'Press / Media'] as const;
type PlanningEvent = typeof plannerTypes[number];
export type QuickFill = { date?: string; venue?: string; guests?: number; event?: PlanningEvent; vibes: Vibe[] };

function validIso(value: string) {
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0,10) === value;
}

export function parseEventLine(line: string, today = new Date().toISOString().slice(0,10)): QuickFill {
  const source=line.trim().slice(0,280);
  const possibleDate=readEventDate(source,today);
  const guests=source.match(/\b([\d,]{1,7})\s+(?:guests|attendees|people)\b/i)?.[1];
  const count=Number(guests?.replace(/,/g,''));
  const venue=source.match(/\bat\s+([^,;]+)(?=[,;]|$)/i)?.[1]?.trim().slice(0,160);
  const known: Array<[RegExp, PlanningEvent]> = [
    [/\b(wedding|reception for our wedding)\b/i,'Wedding'],
    [/\b(corporate|company|brand activation)\b/i,'Corporate event'],
    [/\b(arena|sports)\b/i,'Sports / Arena'],
    [/\b(concert|artist|festival)\b/i,'Artist / Live Performance'],
    [/\b(press|interview)\b/i,'Press / Media'],
    [/\b(birthday|private)\b/i,'Private event'],
  ];
  const hits=known.filter(([pattern])=>pattern.test(source));
  return {
    date:possibleDate,
    guests:Number.isInteger(count)&&count>0&&count<=100000?count:undefined,
    venue:venue && !/^\d+$/.test(venue)?venue:undefined,
    event:hits.length===1?hits[0][1]:undefined,
    vibes:vibes.filter(v=>source.toLowerCase().includes(v.toLowerCase()) || (v==='90s R&B' && /\br&b\b/i.test(source))),
  };
}

type BlueprintInput = { event: PlanningEvent; scale: 'Intimate' | 'Mid-size' | 'Large'; guests?: number; vibes: Vibe[] };
export function makeBlueprint(input: BlueprintInput) {
  const picked = [...new Set(input.vibes)].filter(v=>vibes.includes(v)).slice(0,4);
  const palette = picked.filter(v => v!=='Zero line dances').join(', ') || 'music matched to the room';
  const event=input.event;
  const formalities=event==='Wedding'?'Confirm introductions, first dance and toast cues with the planner.':event==='Corporate event'?'Confirm walk-up tracks, speaker handoffs and hard cue times with production.':'Confirm entrances, live cues and handoffs with the organizer.';
  return {
    version:1 as const, event, scale:input.scale, guests:input.guests ?? null, vibes:picked,
    phases:[
      {name:'Arrival', direction:'Warm, conversational music inspired by ' + palette + '.'},
      {name:'Program', direction:'Give speech and announcements the room. ' + formalities},
      {name:'Peak', direction:'Build into ' + palette + ' with room-responsive transitions. ' + (picked.includes('Zero line dances')?'Leave out line dances.':'Confirm must-plays and exclusions.')},
      {name:'Close', direction:'Agree on a final cue with the organizer; keep a clean fallback for timing changes.'},
    ],
  };
}
export type Blueprint = ReturnType<typeof makeBlueprint>;
export function blueprintSummary(plan: Blueprint) {
  return [plan.event + ' · ' + plan.scale + (plan.guests ? ' · ' + plan.guests + ' guests' : ''),
    ...plan.phases.map(phase=>phase.name + ': ' + phase.direction)].join('\n');
}

export const bookingDraftKey = 'djys_booking_draft';
export type BookingDraft = {
  step: number; event: string; date: string; flexible: boolean; venue: string;
  guests: string; budget: string; organization: string; vibes: Vibe[]; sonicBlueprint?: Blueprint;
};
function record(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}
function clipped(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0,max) : '';
}
function knownEvent(value: unknown): value is PlanningEvent {
  return plannerTypes.some(event=>event===value);
}
function cleanVibes(value: unknown): Vibe[] {
  return Array.isArray(value) ? [...new Set(value.filter((item): item is Vibe => vibes.some(v=>v===item)))].slice(0,4) : [];
}
export function validatedBlueprint(value: unknown): Blueprint | null {
  if (!record(value) || value.version!==1 || !knownEvent(value.event) || (value.scale!=='Intimate' && value.scale!=='Mid-size' && value.scale!=='Large')) return null;
  const count=value.guests;
  if (count!=null && (typeof count!=='number' || !Number.isInteger(count) || count<1 || count>100000)) return null;
  return makeBlueprint({event:value.event,scale:value.scale,guests:typeof count==='number'?count:undefined,vibes:cleanVibes(value.vibes)});
}
export function readBookingDraft(raw: string | null): BookingDraft {
  let candidate:unknown;
  try { candidate=raw && raw.length<8192 ? JSON.parse(raw) : null; } catch { candidate=null; }
  const value=record(candidate)?candidate:{};
  const event=knownEvent(value.event) ? value.event : '';
  const guests=clipped(value.guests,6);
  const date=clipped(value.date,10);
  return {step:event && (value.step===1 || value.step===2)?value.step:0,event,date:validIso(date)?date:'',
    flexible:value.flexible===true,venue:clipped(value.venue,240),guests:/^[0-9]{1,6}$/.test(guests) && +guests>0 && +guests<=100000 ? guests : '',
    budget:clipped(value.budget,120),organization:clipped(value.organization,160),vibes:cleanVibes(value.vibes),
    sonicBlueprint:validatedBlueprint(value.sonicBlueprint)??undefined};
}
export function bookingDraftWithBlueprint(draft: BookingDraft, plan: Blueprint): BookingDraft {
  const same=draft.event===plan.event;
  return {...draft,event:plan.event,step:same?Math.max(1,draft.step):1,
    guests:plan.guests?String(plan.guests):same?draft.guests:'',
    vibes:plan.vibes,sonicBlueprint:plan};
}
export function splitContactName(value: string) {
  const [first='',...remaining]=value.trim().split(/\s+/);
  return {firstName:first.slice(0,80),lastName:remaining.join(' ').slice(0,80)};
}
const monthNames=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function readEventDate(source:string,today:string) {
  const exact=source.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
  if (exact) return validIso(exact)?exact:undefined;
  const natural=source.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:[ ,]+(20\d{2}))?\b/i);
  if (!natural) return;
  const currentYear=Number(today.slice(0,4));
  const month=monthNames.indexOf(natural[1].slice(0,3).toLowerCase())+1;
  const toIso=(year:number)=>[year,String(month).padStart(2,'0'),natural[2].padStart(2,'0')].join('-');
  if (natural[3]) { const date=toIso(Number(natural[3])); return validIso(date)?date:undefined; }
  for(let year=currentYear;year<=currentYear+4;year++){ const date=toIso(year);if(validIso(date)&&date>=today)return date; }
}
