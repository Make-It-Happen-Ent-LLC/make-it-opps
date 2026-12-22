import { defineCatalog, type Spec } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import { z } from 'zod';

export const inquiryEvents = ['Wedding', 'Corporate event', 'Sports / Arena', 'Artist / Live Performance', 'Nightlife / Club', 'Gala / nonprofit', 'Private event', 'Other'] as const;
export type InquiryEvent = (typeof inquiryEvents)[number];
const eventSchema = z.enum(inquiryEvents);
export function allowedInquiryEvent(value: unknown): InquiryEvent | undefined {
  const parsed = eventSchema.safeParse(value);
  return parsed.success ? parsed.data : undefined;
}
const text = z.string().trim().min(1).max(200);
const requiredName = z.strictObject({ label: text });
const optionalFields = z.strictObject({ venueLabel: text, venuePlaceholder: text, detailsLabel: text, detailsPlaceholder: text });
const selectFields = z.strictObject({ label: text, options: z.array(text).min(1).max(8) });
const frozenEvent = z.strictObject({ event: eventSchema });
const offeredEvent = z.strictObject({ initialEvent: eventSchema.optional() });
const empty = z.strictObject({});
const entries = {
  Fields: { props: empty, description: 'Compact public inquiry fields' },
  EventSelect: { props: offeredEvent, description: 'Select the event type on homepage or generic booking' },
  EventBadge: { props: frozenEvent, description: 'Display the fixed destination event type' },
  DateField: { props: requiredName, description: 'Optional native date and a flexible-date control' },
  FormatSelect: { props: selectFields, description: 'Optional destination-specific quick detail' },
  ContactFields: { props: empty, description: 'Required first name and email' },
  OptionalDetails: { props: optionalFields, description: 'Expandable optional venue and written notes' },
  Consent: { props: empty, description: 'Required permission to contact about this inquiry' },
} as const;
export const compactInquiryCatalog = defineCatalog(schema, { components: entries, actions: {} });

const leaf = <T extends keyof typeof entries>(type: T) => z.strictObject({ type: z.literal(type), props: entries[type].props, children: z.tuple([]) });
const common = {
  date: leaf('DateField'),
  contact: leaf('ContactFields'),
  details: leaf('OptionalDetails'),
  consent: leaf('Consent'),
};
const scopedSpec = z.strictObject({
  root: z.literal('fields'),
  elements: z.strictObject({
    fields: z.strictObject({type: z.literal('Fields'), props: empty, children: z.tuple([z.literal('event'), z.literal('date'), z.literal('format'), z.literal('contact'), z.literal('details'), z.literal('consent')])}),
    event: leaf('EventBadge'), format: leaf('FormatSelect'), ...common,
  }),
});
const publicSpec = z.strictObject({
  root: z.literal('fields'),
  elements: z.strictObject({
    fields: z.strictObject({type: z.literal('Fields'), props: empty, children: z.tuple([z.literal('event'), z.literal('date'), z.literal('contact'), z.literal('details'), z.literal('consent')])}),
    event: leaf('EventSelect'), ...common,
  }),
});
const adaptivePublicSpec = z.strictObject({
  root: z.literal('fields'),
  elements: z.strictObject({
    fields: z.strictObject({type: z.literal('Fields'), props: empty, children: z.tuple([z.literal('event'), z.literal('date'), z.literal('format'), z.literal('contact'), z.literal('details'), z.literal('consent')])}),
    event: leaf('EventSelect'), format: leaf('FormatSelect'), ...common,
  }),
});
export function validateCompactInquirySpec(input: unknown): Spec | null {
  const parsed = z.union([scopedSpec, publicSpec, adaptivePublicSpec]).safeParse(input);
  return parsed.success ? parsed.data : null;
}

export type CompactInquiryProfile = {
  eventType?: InquiryEvent;
  initialEventType?: InquiryEvent;
  dateLabel: string;
  intentLabel: string;
  formats: readonly string[];
  venueLabel: string;
  venuePlaceholder: string;
  detailsLabel: string;
  detailsPlaceholder: string;
};
export function buildCompactInquirySpec(profile: CompactInquiryProfile): Spec | null {
  const scoped = !!profile.eventType;
  const selected = allowedInquiryEvent(profile.initialEventType);
  return validateCompactInquirySpec({
    root: 'fields',
    elements: {
      fields: {type: 'Fields', props: {}, children: scoped ? ['event','date','format','contact','details','consent'] : ['event','date','contact','details','consent']},
      event: scoped ? {type: 'EventBadge', props: {event: profile.eventType}, children: []} : {type: 'EventSelect', props: selected ? {initialEvent:selected} : {}, children: []},
      date: {type: 'DateField', props: {label: profile.dateLabel}, children: []},
      ...(scoped ? {format: {type: 'FormatSelect', props: {label: profile.intentLabel, options: [...profile.formats]}, children: []}} : {}),
      contact: {type: 'ContactFields', props: {}, children: []},
      details: {type: 'OptionalDetails', props: {venueLabel: profile.venueLabel, venuePlaceholder: profile.venuePlaceholder, detailsLabel: profile.detailsLabel, detailsPlaceholder: profile.detailsPlaceholder}, children: []},
      consent: {type: 'Consent', props: {}, children: []},
    },
  });
}

/** Public event selection remains editable; a validated catalog graph adds only the relevant branch. */
export function buildProgressiveInquirySpec(profile: CompactInquiryProfile): Spec | null {
  const spec = buildCompactInquirySpec(profile);
  if (!spec || profile.eventType || !profile.formats.length) return spec;
  return validateCompactInquirySpec({
    ...spec,
    elements: {
      ...spec.elements,
      fields: {...spec.elements.fields, children: ['event','date','format','contact','details','consent']},
      format: {type: 'FormatSelect', props: {label: profile.intentLabel, options: [...profile.formats]}, children: []},
    },
  });
}

export function validInquiryDate(value: string, today: string): boolean {
  if (!value) return true;
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(value) || value < today) return false;
  const checked = new Date(value + 'T00:00:00Z');
  return Number.isFinite(checked.getTime()) && checked.toISOString().slice(0, 10) === value;
}

export type InquiryMeta = { sourcePage: string; referrer: string; search: string; startedAt: number | null; today: string };
export function prepareCompactInquiry(data: FormData, profile: CompactInquiryProfile, meta: InquiryMeta) {
  const string = (key: string, max: number) => String(data.get(key) ?? '').trim().slice(0,max);
  const event = eventSchema.safeParse(profile.eventType ?? string('eventType',100));
  const firstName = string('firstName',80);
  const email = string('email',200);
  const date = String(data.get('eventDate') ?? '');
  const consent = data.get('consent') === 'on';
  if (!event.success || !firstName || !/^\S+@\S+\.\S+$/.test(email) || !consent || !validInquiryDate(date,meta.today) || String(data.get('website') ?? '')) return null;
  const format = string('format',200);
  const note = string('details',4500);
  const utm = new URLSearchParams(meta.search);
  const tag = (key: string) => utm.get(key)?.slice(0,160) || null;
  return {
    firstName,email,eventType:event.data,eventDate:date || null,venue:string('venue',240) || null,
    details:[profile.formats.includes(format) ? `Selected format: ${format}` : '',note].filter(Boolean).join('\n') || null,
    consent: true as const, website:'', source:'website',sourcePage:meta.sourcePage.slice(0,300), referrer:meta.referrer.slice(0,1000) || null,
    utmSource:tag('utm_source'),utmMedium:tag('utm_medium'),utmCampaign:tag('utm_campaign'),utmContent:tag('utm_content'),startedAt:meta.startedAt,
  };
}

export function inquirySubmissionKey(previous: {fingerprint:string; key:string} | null, fingerprint: string, random: () => string) {
  return previous?.fingerprint === fingerprint ? previous : { fingerprint, key:random() };
}
