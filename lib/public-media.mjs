// This is the complete disclosure boundary. MP4s and posters were already in public/.
export const publicMediaAssets = Object.freeze({
  '/media/archive/reel-01.mp4': 'video/mp4',
  '/media/archive/poster-01.webp': 'image/webp',
  '/media/archive/reel-14.mp4': 'video/mp4',
  '/media/archive/poster-14.webp': 'image/webp',
  '/media/archive/reel-17.mp4': 'video/mp4',
  '/media/archive/poster-17.webp': 'image/webp',
  '/media/arena-hero-original-720.mp4': 'video/mp4',
  '/media/arena-hero-original-1080.mp4': 'video/mp4',
  '/media/arena-hero-poster.jpg': 'image/jpeg',
  '/media/dj-ys-arena-captions.vtt': 'text/vtt; charset=utf-8',
});

/** @param {string | undefined} value */
export function publicMediaRewrites(value) {
  if (!value) return [];
  const uri = new URL(value);
  if (uri.protocol !== 'https:' || uri.pathname !== '/' || uri.port || uri.username ||
      uri.password || uri.search || uri.hash ||
      uri.hostname !== 'dj-ys-media.johnnyc.workers.dev') {
    throw new Error('DJYS_PUBLIC_MEDIA_ORIGIN must be the dedicated HTTPS dj-ys-media Workers origin.');
  }
  return Object.keys(publicMediaAssets).map(source => ({ source, destination: uri.origin + source }));
}
