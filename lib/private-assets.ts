const approvedPublicMotionIds = new Set(['01', '07', '14', '17']);

export const privatePhotoNames = Array.from(
  { length: 55 },
  (_, index) => `photo-${String(index + 1).padStart(2, '0')}.webp`,
);

export const privateMotionNames = Array.from({ length: 20 }, (_, index) => String(index + 1).padStart(2, '0'))
  .filter((id) => !approvedPublicMotionIds.has(id))
  .flatMap((id) => [`reel-${id}.mp4`, `poster-${id}.webp`]);

const privateAssetNames = new Set([...privatePhotoNames, ...privateMotionNames]);

export function isPrivateAssetName(value: string): boolean {
  return privateAssetNames.has(value);
}

export function privateAssetContentType(value: string): 'image/webp' | 'video/mp4' {
  return value.endsWith('.mp4') ? 'video/mp4' : 'image/webp';
}

export function privateAssetObjectKey(value: string): string {
  return `brand-archive/${value}`;
}

