// Client-safe booking constants. Kept free of zod so the booking form's
// suggestion helper does not pull the server validation schema into the browser bundle.
export const bookingKinds = ['wedding', 'corporate', 'gala', 'live', 'private', 'sports', 'nightlife'] as const;
export type BookingKind = (typeof bookingKinds)[number];
export const bookingKindLabels: Record<BookingKind, string> = {
  wedding: 'Wedding', corporate: 'Corporate event', gala: 'Gala / nonprofit',
  live: 'Artist / Live Performance', private: 'Private event',
  sports: 'Sports / Arena', nightlife: 'Nightlife / Club',
};
