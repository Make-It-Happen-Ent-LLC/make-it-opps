export const heroScenes = [
  { id:'arena', label:'Arena', poster:'/media/arena-hero-poster.jpg', alt:'DJ YS at the turntables overlooking an arena', caption:'Music on cue. Energy in the stands.', event:'sports', explore:'/sports', position:'65% center' },
  { id:'wedding', label:'Weddings', poster:'/media/weddings/website-select-first-dance-poster.webp', alt:'A couple during their first dance', caption:'Your people. Your soundtrack. Your night.', event:'wedding', explore:'/weddings', position:'center 42%' },
  { id:'corporate', label:'Corporate', poster:'/media/dj-ys-event-02.jpg', alt:'DJ setup at an event', caption:'Hit every cue. Move the room.', event:'corporate', explore:'/corporate-events', position:'60% center' },
  { id:'nightlife', label:'Nightlife', poster:'/media/field-notes/packed-club.webp', alt:'A packed nightclub audience', caption:'A live mix shaped by the room.', event:'nightlife', explore:'/live-music', position:'center' },
] as const;
export type HeroScene = typeof heroScenes[number]['id'];
export function heroBookingHref(scene: HeroScene|null): string {
 const entry=heroScenes.find(s=>s.id===scene);
 return entry ? '/booking?event='+entry.event : '/booking';
}
