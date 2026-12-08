export const rooms = ['sports', 'wedding', 'live', 'corporate', 'private', 'press'] as const;
type Room = typeof rooms[number];
export function bookingHref(room?: Room) {
  return room ? '/booking?event=' + room : '/booking';
}
export function roomForPath(path: string): Room | undefined {
  switch (path.split('/')[1]) {
    case 'sports': return 'sports';
    case 'weddings': return 'wedding';
    case 'live':
    case 'live-music': return 'live';
    case 'corporate-events': return 'corporate';
    case 'press': return 'press';
  }
}
