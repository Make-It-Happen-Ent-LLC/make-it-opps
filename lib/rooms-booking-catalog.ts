import { defineCatalog } from '@json-render/core';
import { schema } from '@json-render/react/schema';
import type { Spec } from '@json-render/react';
import { z } from 'zod';
import { bookingKindLabels } from './booking-decision.ts';
import { noRoomSuggestion, roomBookingHref, roomBookingKind, roomSuggestion } from './rooms-booking.ts';

const bookingParams = z.object({ kind: roomBookingKind.nullable() }).strict();
const cardProps = z.object({ title: z.string().max(80), description: z.string().max(160) }).strict();
const buttonProps = z.object({ label: z.string().max(70), kind: roomBookingKind.nullable() }).strict();

export const roomsAssistCatalog = defineCatalog(schema, {
  components: {
    Recommendation: { props: cardProps, slots: ['default'], description: 'Booking suggestion or deterministic fallback.' },
    OpenBooking: { props: buttonProps, description: 'Opens only the DJ YS booking page, with an optional permitted category.' },
  },
  actions: {
    open_booking: { params: bookingParams, description: 'Open a checked local booking URL, never send an inquiry.' },
  },
});

const specSchema = z.object({
  root: z.literal('recommendation'),
  elements: z.object({
    recommendation: z.object({
      type: z.literal('Recommendation'), props: cardProps, children: z.tuple([z.literal('open')]),
    }).strict(),
    open: z.object({
      type: z.literal('OpenBooking'), props: buttonProps,
      on: z.object({ click: z.object({ action: z.literal('open_booking'), params: bookingParams }).strict() }).strict(),
    }).strict(),
  }).strict(),
}).strict().superRefine((spec, ctx) => {
  if (spec.elements.open.props.kind !== spec.elements.open.on.click.params.kind) {
    ctx.addIssue({ code: 'custom', message: 'Displayed and executable booking kinds must match.' });
  }
});
export const validateRoomsAssistSpec = (input: unknown) => specSchema.safeParse(input);

export function roomsOpenBookingAction(input: unknown, navigate: (href: string) => void) {
  const p = bookingParams.safeParse(input);
  if (!p.success) return false;
  navigate(roomBookingHref(p.data.kind));
  return true;
}

export function buildRoomsAssistSpec(input: unknown): Spec {
  const result = roomSuggestion.safeParse(input);
  const suggestion = result.success ? result.data : noRoomSuggestion;
  const kind = suggestion.kind;
  const spec: Spec = {
    root: 'recommendation',
    elements: {
      recommendation: {
        type: 'Recommendation',
        props: {
          title: kind ? bookingKindLabels[kind] : 'Choose during booking',
          description: kind ? 'We can start the inquiry in this category. You can change it at any time.' : 'Open the normal inquiry and pick the category yourself. Nothing has been sent.',
        },
        children: ['open'],
      },
      open: {
        type: 'OpenBooking', props: { label: kind ? 'Open suggested booking' : 'Open booking', kind },
        on: { click: { action: 'open_booking', params: { kind } } },
      },
    },
  };
  return specSchema.parse(spec);
}
