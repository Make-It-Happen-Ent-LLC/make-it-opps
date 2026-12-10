export const destinationBooking = {
  corporate: {
    eventType: 'Corporate event',
    kicker: 'Corporate inquiries',
    title: 'Start with the program.',
    description: 'Choose the date of your activation or the first day of your program. Jordan will review the date and the scope together.',
    dateLabel: 'Program start date',
    intentLabel: 'What are you producing?',
    formats: ['Brand activation', 'Awards or live program', 'Company party', 'Team game show'],
    venueLabel: 'Venue or activation site',
    venuePlaceholder: 'Convention center, office or venue',
    detailsLabel: 'Run of show and production needs',
    detailsPlaceholder: 'Walk-on cues, emcee needs, sound setup, multi-day schedule or proposal deadline.',
    dateStepTitle: 'Where’s the program happening?',
    contactsTitle: 'Who’s coordinating the program?',
  },
  weddings: {
    eventType: 'Wedding',
    kicker: 'Wedding inquiries',
    title: 'Tell us your wedding date.',
    description: 'If you’re between dates or still venue shopping, keep it open and tell us what you’re imagining.',
    dateLabel: 'Wedding date',
    intentLabel: 'Which parts of the day?',
    formats: ['Ceremony and reception', 'Reception only', 'Still planning'],
    venueLabel: 'Wedding venue',
    venuePlaceholder: 'Ceremony or reception location',
    detailsLabel: 'What should the celebration feel like?',
    detailsPlaceholder: 'Ceremony cues, introductions, a first dance, and what you want the dance floor to feel like.',
    dateStepTitle: 'Where are you celebrating?',
    contactsTitle: 'Where can Jordan reach you?',
  },
  sports: {
    eventType: 'Sports / Arena',
    kicker: 'Sports and arena inquiries',
    title: 'Start with game day.',
    description: 'Choose the game or first date of the series. You can share the full schedule and production needs in the next step.',
    dateLabel: 'Game or series start date',
    intentLabel: 'What’s on the schedule?',
    formats: ['Game presentation', 'Tournament or series', 'Fan activation'],
    venueLabel: 'Arena or venue',
    venuePlaceholder: 'Arena, stadium or tournament site',
    detailsLabel: 'Game presentation and cue needs',
    detailsPlaceholder: 'Team or league, puck drop or tip-off, entrances, breaks and game-presentation handoffs.',
    dateStepTitle: 'Which building and city?',
    contactsTitle: 'Who’s coordinating game presentation?',
  },
  live: {
    eventType: 'Artist / Live Performance',
    kicker: 'Live performance inquiries',
    title: 'Put the set on the calendar.',
    description: 'Choose the show date if it’s set. If you’re still working out the bill, share what you know and keep the date flexible.',
    dateLabel: 'Show date',
    intentLabel: 'What kind of set?',
    formats: ['Artist support', 'Opening set', 'Club headline set'],
    venueLabel: 'Venue or club',
    venuePlaceholder: 'Venue, club or festival',
    detailsLabel: 'Lineup and set details',
    detailsPlaceholder: 'Lineup, set length, soundcheck, technical handoffs and any backline already at the venue.',
    dateStepTitle: 'Where’s the set?',
    contactsTitle: 'Who’s advancing the show?',
  },
} as const;

export type DestinationBookingVariant = keyof typeof destinationBooking;
export type DestinationBookingProfile = (typeof destinationBooking)[DestinationBookingVariant];

export function dateInCentralTime(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const get = (kind: Intl.DateTimeFormatPartTypes) => parts.find(part => part.type === kind)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function monthDates(month: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new RangeError('Invalid calendar month');
  const [year, oneBasedMonth] = month.split('-').map(Number);
  if (year < 1000 || year > 9999) throw new RangeError('Invalid calendar year');
  const first = new Date(Date.UTC(year, oneBasedMonth - 1, 1));
  const numberOfDays = new Date(Date.UTC(year, oneBasedMonth, 0)).getUTCDate();
  return {
    leading: first.getUTCDay(),
    days: Array.from({ length: numberOfDays }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`),
    name: new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first),
  };
}

export function moveMonth(month: string, delta: number) {
  const [year, oneBasedMonth] = month.split('-').map(Number);
  const next = new Date(Date.UTC(year, oneBasedMonth - 1 + delta, 1));
  return next.toISOString().slice(0, 7);
}

export function isRequestDate(date: string, today: string, lastMonth: string): boolean {
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date) || date < today || date.slice(0, 7) > lastMonth) return false;
  return monthDates(date.slice(0, 7)).days.includes(date);
}
