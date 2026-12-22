import { allowedInquiryEvent, validInquiryDate, type CompactInquiryProfile, type InquiryEvent } from './compact-inquiry-spec.ts';
import { destinationBooking } from './destination-booking.ts';

type Branch = Pick<CompactInquiryProfile,'dateLabel'|'intentLabel'|'formats'|'venueLabel'|'venuePlaceholder'|'detailsLabel'|'detailsPlaceholder'>;
const branches: Partial<Record<InquiryEvent, Branch>> = {
  'Wedding': destinationBooking.weddings,
  'Corporate event': destinationBooking.corporate,
  'Sports / Arena': destinationBooking.sports,
  'Artist / Live Performance': destinationBooking.live,
  'Nightlife / Club': {dateLabel:'Night of the set',intentLabel:'What kind of night?',formats:['Club headline','Opening set','Special event'],venueLabel:'Club or venue',venuePlaceholder:'Venue or city',detailsLabel:'The room and set',detailsPlaceholder:'Set style, lineup, times and production.'},
  'Gala / nonprofit': {dateLabel:'Gala date',intentLabel:'What’s the occasion?',formats:['Fundraiser','Awards gala','Community celebration'],venueLabel:'Gala venue',venuePlaceholder:'Venue or city',detailsLabel:'Program and cause',detailsPlaceholder:'Run of show, emcee support, audience and mission.'},
  'Private event': {dateLabel:'Celebration date',intentLabel:'Who are we celebrating?',formats:['Birthday','Anniversary','Private party'],venueLabel:'Location',venuePlaceholder:'Venue or city',detailsLabel:'Celebration details',detailsPlaceholder:'Guests, music preferences, timing and sound.'},
};
export function progressiveInquiryProfile(base: CompactInquiryProfile, selected: unknown): CompactInquiryProfile {
  if (base.eventType) return base;
  const event = allowedInquiryEvent(selected);
  const branch = event ? branches[event] : undefined;
  // Only copy the approved field vocabulary; do not copy a fixed eventType from
  // a destination object or let a model synthesize labels, options or actions.
  return { ...base, initialEventType: event, ...(branch ? {
    dateLabel:branch.dateLabel,intentLabel:branch.intentLabel,formats:branch.formats,
    venueLabel:branch.venueLabel,venuePlaceholder:branch.venuePlaceholder,
    detailsLabel:branch.detailsLabel,detailsPlaceholder:branch.detailsPlaceholder,
  } : {}) };
}
export type ConciergeStep=1|2|3;
export function conciergeStepError(step: ConciergeStep, data: FormData, profile: CompactInquiryProfile, today:string):string|null {
  if(step===1 && !allowedInquiryEvent(profile.eventType ?? data.get('eventType'))) return 'Choose an experience to continue.';
  if(step===2 && !validInquiryDate(String(data.get('eventDate')??''),today)) return 'Choose a valid upcoming date or leave it flexible.';
  return null;
}
