import type { rooms } from './flagship-routing';

export type AudioRoom = typeof rooms[number];
export type RoomClip = {
  room: AudioRoom;
  title: string;
  src: string;
  seconds: number;
  kind?: 'preview' | 'mix';
};

const titles: Partial<Record<AudioRoom, string>> = {
  sports: 'Arena Ice', wedding: 'Wedding Peak', live: 'First Avenue', corporate: 'Corporate Room',
};
const audioDir = '/media/flagship-audio/';

/** Opt in only after clearing the actual, same-origin files. Empty config makes zero requests. */
export function configuredClips(value?: string, mixes?: string): RoomClip[] {
  const clips = [...new Set((value ?? '').split(',').map(x => x.trim()))].flatMap<RoomClip>(room =>
    Object.hasOwn(titles, room) ? [{
      room: room as AudioRoom, title: titles[room as AudioRoom]!,
      src: audioDir + room + '.mp3', seconds: 15, kind: 'preview',
    }] : []);
  if ((mixes ?? '').split(',').map(x=>x.trim()).includes('shuffle-house')) {
    clips.push({room:'live',title:'I just wanna SHUFFLE (House Mix)',src:audioDir+'shuffle-house.mp3',seconds:1900,kind:'mix'});
  }
  return clips;
}
export const fadeSeconds = .35;
export function equalPower(fadingIn: boolean, amplitude = 1): Float32Array<ArrayBuffer> {
  return Float32Array.from({length:64}, (_, i) => amplitude * (fadingIn ? Math.sin : Math.cos)(i / 63 * Math.PI / 2));
}
