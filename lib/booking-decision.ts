import { z } from 'zod';

export const bookingDecisionInput = z.object({
  audience: z.enum(['couple', 'team', 'nonprofit', 'fans', 'friends', 'sports-team', 'promoter', 'unsure']),
  format: z.enum(['ceremony', 'celebration', 'program', 'live-show', 'game-show', 'in-arena', 'reception', 'unsure']),
}).strict();
export type BookingCue = z.infer<typeof bookingDecisionInput>;
export const bookingKinds = ['wedding', 'corporate', 'gala', 'live', 'private', 'sports', 'nightlife'] as const;
const kindSchema = z.enum(bookingKinds);
export type BookingKind = z.infer<typeof kindSchema>;
export const bookingKindLabels: Record<BookingKind, string> = {
  wedding: 'Wedding', corporate: 'Corporate event', gala: 'Gala / nonprofit',
  live: 'Artist / Live Performance', private: 'Private event',
  sports: 'Sports / Arena', nightlife: 'Nightlife / Club',
};
type Provider = (cue: BookingCue) => Promise<{ choice: unknown; probability: unknown }>;
type Suggestion = { kind: BookingKind | null; source: 'rules' | 'decisions' | 'none' };
export async function suggestBooking(cue: BookingCue, provider?: Provider): Promise<Suggestion> {
  const rules: BookingKind | null =
    cue.audience === 'couple' && (cue.format === 'ceremony' || cue.format === 'reception') ? 'wedding'
    : cue.audience === 'team' && (cue.format === 'program' || cue.format === 'game-show') ? 'corporate'
    : cue.audience === 'sports-team' && cue.format === 'in-arena' ? 'sports'
    : cue.audience === 'promoter' && cue.format === 'live-show' ? 'nightlife'
    : cue.audience === 'nonprofit' && cue.format === 'program' ? 'gala'
    : cue.audience === 'fans' && cue.format === 'live-show' ? 'live'
    : cue.audience === 'friends' && cue.format === 'celebration' ? 'private' : null;
  if (rules) return { kind: rules, source: 'rules' };
  if (!provider || cue.audience === 'unsure' || cue.format === 'unsure') return { kind: null, source: 'none' };
  try {
    const answer = await provider(cue);
    const kind = kindSchema.safeParse(answer.choice);
    const confidence = answer.probability;
    if (kind.success && typeof confidence === 'number' && Number.isFinite(confidence) && confidence >= 0.75 && confidence <= 1) {
      return { kind: kind.data, source: 'decisions' };
    }
  } catch { /* Normal inquiry remains available. */ }
  return { kind: null, source: 'none' };
}
