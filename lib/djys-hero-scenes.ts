export const heroScenes = [
  { id:'arena', label:'Arena', eyebrow:'Twin Cities · Arena DJ', poster:'/media/arena-hero-poster.jpg', alt:'DJ YS at the turntables overlooking an arena', caption:'Music on cue. Energy in the stands.', event:'sports', explore:'/sports', position:'65% center' },
  { id:'wedding', label:'Weddings', eyebrow:'Twin Cities · Wedding DJ', poster:'/media/redesign/wedding-couple-proof-1280.webp', alt:'DJ YS with a wedding couple on the dance floor', caption:'Your people. Your soundtrack. Your night.', event:'wedding', explore:'/weddings', position:'center 38%' },
  { id:'corporate', label:'Corporate', eyebrow:'Twin Cities · Corporate DJ', poster:'/media/drive/corporate-yahoo-1280.webp', alt:'DJ YS behind the decks in a yellow Yahoo shirt at a branded corporate event', caption:'Hit every cue. Move the room.', event:'corporate', explore:'/corporate-events', position:'58% 40%' },
  { id:'nightlife', label:'Nightlife', eyebrow:'Twin Cities · Nightlife DJ', poster:'/media/archive/ys-booth-closeup.webp', alt:'DJ YS close at the decks inside a packed nightclub', caption:'A live mix shaped by the room.', event:'nightlife', explore:'/live-music', position:'center 28%' },
] as const;
export type HeroScene = typeof heroScenes[number]['id'];
export function heroBookingHref(scene: HeroScene|null): string {
 const entry=heroScenes.find(s=>s.id===scene);
 return entry ? '/booking?event='+entry.event : '/booking';
}

export function heroSceneEyebrow(scene: HeroScene|null): string {
 return heroScenes.find(s=>s.id===scene)?.eyebrow ?? 'Twin Cities · DJ & emcee';
}
