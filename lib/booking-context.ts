/** Public query aliases never change the stored inquiry eventType values. */
const eventContexts: Record<string, string> = {
 wedding: 'Wedding', corporate: 'Corporate event', sports: 'Sports / Arena',
 artist: 'Artist / Live Performance', live: 'Artist / Live Performance', nightlife: 'Nightlife / Club',
 private: 'Private event', 'private-parties': 'Private event',
 prom: 'Prom / School dance', proms: 'Prom / School dance', school: 'Prom / School dance',
};
export const bookingEventType = (value: string | string[] | undefined): string => typeof value === 'string' ? eventContexts[value] ?? '' : '';
