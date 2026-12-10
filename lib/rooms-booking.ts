import { z } from 'zod';
import { bookingKinds, type BookingKind } from './booking-decision.ts';

export const roomIds = ['arena', 'weddings', 'live', 'corporate'] as const;
export const roomIdSchema = z.enum(roomIds);
export type RoomId = z.infer<typeof roomIdSchema>;
export const roomBooking = {
  arena: { label: 'Arena', kind: 'sports' },
  weddings: { label: 'Weddings', kind: 'wedding' },
  live: { label: 'On Stage', kind: 'nightlife' },
  corporate: { label: 'Corporate', kind: 'corporate' },
} as const satisfies Record<RoomId, { label: string; kind: BookingKind }>;
export const roomBookingKind = z.enum(bookingKinds);
export const roomSuggestion = z.union([
  z.object({ kind: roomBookingKind, source: z.enum(['rules', 'decisions']) }).strict(),
  z.object({ kind: z.null(), source: z.literal('none') }).strict(),
]);
export type RoomSuggestion = z.infer<typeof roomSuggestion>;
export const noRoomSuggestion: RoomSuggestion = { kind: null, source: 'none' };

export function roomAssistHref(value: unknown) {
  const room = roomIdSchema.safeParse(value);
  return room.success ? `/preview/rooms/assist?room=${room.data}` : '/preview/rooms/assist';
}

export function roomBookingHref(value: unknown) {
  const kind = roomBookingKind.safeParse(value);
  return kind.success ? `/booking?event=${kind.data}` : '/booking';
}

export function roomsPreviewEnabled(env: string | undefined, mode: string | undefined) {
  return env === 'preview' || (!env && mode === 'development');
}
