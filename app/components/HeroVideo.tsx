'use client';
import { ScrollVideo } from './ScrollVideo';
export function HeroVideo({ src, poster }: { src: string; poster: string }) {
  return <ScrollVideo src={src} mobileSrc={src === '/media/arena-hero-original-1080.mp4' ? '/media/arena-hero-original-720.mp4' : undefined} poster={poster} label="DJ YS performance film" />;
}
