/** Public query aliases never change the stored inquiry eventType values. */
const eventContexts: Record<string, string> = {
 wedding: 'Wedding', corporate: 'Corporate event', sports: 'Sports / Arena',
 artist: 'Artist / Live Performance', live: 'Artist / Live Performance', nightlife: 'Nightlife / Club', private: 'Private event', other: 'Other',
};
export const bookingEventType = (value: string | string[] | undefined): string => typeof value === 'string' && Object.hasOwn(eventContexts, value) ? eventContexts[value] : '';
