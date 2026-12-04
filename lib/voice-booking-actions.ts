import { z } from 'zod';
import { bookingKinds, type BookingKind } from './booking-decision.ts';
import { heroEntryScenes } from './djys-hero-scenes.ts';

const sceneIds = heroEntryScenes.map(({id}) => id);
export const voiceSceneInput = z.object({ scene: z.enum(sceneIds) }).strict();
export const voiceBookingInput = z.object({ event: z.enum(bookingKinds) }).strict();
export const voiceBookingAction = z.discriminatedUnion('type', [
  voiceSceneInput.extend({ type: z.literal('choose_scene') }),
  voiceBookingInput.extend({ type: z.literal('open_booking') }),
]);
export type VoiceBookingAction = z.infer<typeof voiceBookingAction>;

export function bookingPath(event: z.infer<typeof voiceBookingInput>['event']) {
  return '/booking?event=' + event;
}

export function eventHeroScene(event: BookingKind) {
  return ({ wedding:'wedding', corporate:'corporate', gala:'corporate', sports:'arena',
    nightlife:'nightlife', live:'nightlife', private:null } as const)[event];
}
