export const heroScenes = [
  { id:'arena-promo', label:'Arena promo', eyebrow:'Twin Cities · Arena DJ', poster:'/media/highlights/djys-arena-promo-poster.jpg', video:'/media/highlights/djys-arena-promo.mp4', alt:'Frame from the DJ YS arena promo', caption:'Inside the arena. DJ YS in action.', event:'sports', explore:'/sports', position:'center' },
  { id:'arena', label:'Arena', eyebrow:'Twin Cities · Arena DJ', poster:'/media/arena-hero-poster.jpg', video:'/media/arena-hero-original-1080.mp4', mobileVideo:'/media/arena-hero-original-720.mp4', captions:'/media/dj-ys-arena-captions.vtt', alt:'DJ YS at the turntables overlooking an arena', caption:'Music on cue. Energy in the stands.', event:'sports', explore:'/sports', position:'65% center' },
  { id:'wedding', label:'Weddings', eyebrow:'Twin Cities · Wedding DJ', poster:'/media/redesign/wedding-first-dance-1280.webp', video:'/media/redesign/wedding-first-dance-silent.mp4', alt:'A couple embraces during their first dance as guests applaud', caption:'Your people. Your soundtrack. Your night.', event:'wedding', explore:'/weddings', position:'center 42%' },
  { id:'corporate', label:'Corporate', eyebrow:'Twin Cities · Corporate DJ', poster:'/media/highlights/djys-tcl-activation-poster.jpg', video:'/media/highlights/djys-tcl-activation.mp4', alt:'TCL brand activation and DJ setup', caption:'Hit every cue. Move the room.', event:'corporate', explore:'/corporate-events', position:'60% center' },
  { id:'nightlife', label:'Nightlife', eyebrow:'Twin Cities · Nightlife DJ', poster:'/media/redesign/live-crowd-wide-1280.webp', video:'/media/redesign/live-crowd-wide-silent.mp4', alt:'A packed nightclub audience', caption:'A live mix shaped by the room.', event:'nightlife', explore:'/live-music', position:'center' },
] as const;
export type HeroScene = typeof heroScenes[number]['id'];
// A film sequence and a visitor's event choice are intentionally different.
export const heroEntryScenes = heroScenes.filter(scene => scene.id !== 'arena-promo');
export function heroEntryForFilm(film: HeroScene) {
 return film === 'arena-promo' ? 'arena' : film;
}
export function heroBookingHref(scene: HeroScene|null): string {
 const entry=heroScenes.find(s=>s.id===scene);
 return entry ? '/booking?event='+entry.event : '/booking';
}

export function heroSceneEyebrow(scene: HeroScene|null): string {
 return heroScenes.find(s=>s.id===scene)?.eyebrow ?? 'Twin Cities · DJ & emcee';
}

export function nextHeroScene(id: HeroScene): HeroScene {
 return heroScenes[(heroScenes.findIndex(s=>s.id===id)+1)%heroScenes.length].id;
}
