export const visualWorlds = [
  { id: 'arena', label: 'Sports', href: '/sports', title: 'Game night is a show.', detail: 'Timing. Anticipation. An entire building.', image: '/media/dj-ys-wild-on-ice.webp', source: 'DJ YS at a Minnesota Wild arena' },
  { id: 'weddings', label: 'Weddings', href: '/weddings', title: 'A night that belongs to you.', detail: 'Your people. Your music. Your night.', image: '/media/weddings/website-select-first-dance-poster.webp', source: 'First dance · selected wedding footage' },
  { id: 'corporate', label: 'Corporate', href: '/corporate-events', title: 'Make the right impression.', detail: 'Walk-ons. Transitions. The afterparty.', image: '/media/dj-ys-event-02.webp', source: 'An event DJ setup · media archive' },
  { id: 'nightlife', label: 'Artists + nightlife', href: '/live-music', title: 'After dark, all in.', detail: 'Live instinct. Deep cuts. Hands in the air.', image: '/media/field-notes/packed-club.webp', source: 'A packed club · DJ YS media archive' },
  { id: 'private', label: 'Private events', href: '/booking', title: 'Your room. Your rules.', detail: 'A personal celebration, with its own soundtrack.', image: '/media/archive/ys-private-event.webp', source: 'DJ YS with a guest · media archive' },
] as const;
export function worldForEvent(type: string) {
  const value = type.toLowerCase();
  return value.includes('wedding') ? 'weddings' : value.includes('sport') ? 'arena' : value.includes('corporate') || value.includes('gala') ? 'corporate' : value.includes('live') || value.includes('nightlife') ? 'nightlife' : 'private';
}
