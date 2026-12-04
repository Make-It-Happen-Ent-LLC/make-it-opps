import type { Metadata, MetadataRoute } from 'next';
import { isPrivatePreview, publicSiteUrl } from './public-seo.ts';

export const highlights = {
  'arena-promo': {
    slug: 'arena-promo', route: 'sports',
    label: 'DJ YS / SPORTS & ARENAS',
    title: 'Inside the arena.',
    seoTitle: 'DJ YS Arena DJ Performance | Sports & Arena Film',
    description: 'Watch DJ YS behind the decks in an arena performance highlight, with the energy of the building around him.',
    src: '/media/highlights/djys-arena-promo.mp4',
    poster: '/media/highlights/djys-arena-promo-poster.jpg',
    posterAlt: 'A frame from the DJ YS arena performance film',
    duration: '0:28', durationSeconds: 27.633333, isoDuration: 'PT27.633333S',
    width: 910, height: 512,
    publicationEnv: 'DJYS_ARENA_VIDEO_FIRST_PUBLISHED_AT',
    serviceLabel: 'Sports and arena DJ services',
  },
  'tcl-activation': {
    slug: 'tcl-activation', route: 'corporate-events',
    label: 'MAKE IT HAPPEN / BRAND EVENTS',
    title: 'The TCL activation.',
    seoTitle: 'DJ YS TCL Brand Event Activation | Corporate Event Film',
    description: 'Watch a DJ YS event highlight showing the blue-lit TCL exhibition booth and live DJ setup.',
    src: '/media/highlights/djys-tcl-activation.mp4',
    poster: '/media/highlights/djys-tcl-activation-poster.jpg',
    posterAlt: 'A frame from the TCL exhibition activation film',
    duration: '0:13', durationSeconds: 13.1, isoDuration: 'PT13.1S',
    width: 910, height: 512,
    publicationEnv: 'DJYS_TCL_VIDEO_FIRST_PUBLISHED_AT',
    serviceLabel: 'Corporate and brand event DJ services',
  },
} as const;

export type Highlight = typeof highlights[keyof typeof highlights];
type Env = Record<string, string | undefined>;

export function highlightBySlug(slug: string): Highlight | undefined {
  return Object.hasOwn(highlights,slug) ? highlights[slug as keyof typeof highlights] : undefined;
}

export function highlightPublicationDate(clip: Highlight, env: Env = process.env): string | null {
  const value=env[clip.publicationEnv];
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)) return null;
  const ms=Date.parse(value);
  return Number.isFinite(ms) && ms<=Date.now() ? value : null;
}
export const highlightPath=(clip: Highlight)=>'/media/'+clip.slug;

export function highlightMetadata(clip: Highlight, env: Env = process.env): Metadata {
  const path=highlightPath(clip);
  const indexable=!isPrivatePreview(env)&&Boolean(highlightPublicationDate(clip,env));
  const image={url:clip.poster,width:clip.width,height:clip.height,alt:clip.posterAlt};
  return {
    title:{absolute:clip.seoTitle},
    description:clip.description,
    alternates:{canonical:path},
    robots:indexable?{index:true,follow:true,'max-image-preview':'large','max-video-preview':-1}:{index:false,follow:false},
    openGraph:{type:'video.other',locale:'en_US',siteName:'DJ YS + Make It Happen Entertainment',title:clip.seoTitle,description:clip.description,url:path,images:[image],videos:[{url:clip.src,width:clip.width,height:clip.height,type:'video/mp4'}]},
    twitter:{card:'summary_large_image',title:clip.seoTitle,description:clip.description,images:[{url:clip.poster,alt:clip.posterAlt}]},
  };
}

export function highlightVideoGraph(clip: Highlight, env: Env = process.env) {
  const date=highlightPublicationDate(clip,env);
  if (!date || isPrivatePreview(env)) return null;
  const base=publicSiteUrl();
  return {
    '@context':'https://schema.org','@type':'VideoObject','@id':base+highlightPath(clip)+'#video',
    name:clip.seoTitle,description:clip.description,thumbnailUrl:base+clip.poster,
    uploadDate:date,duration:clip.isoDuration,contentUrl:base+clip.src,
    url:base+highlightPath(clip),width:clip.width,height:clip.height,
    creator:{'@id':base+'/#dj-ys'},
  };
}

export function publishedHighlightPaths(env: Env = process.env): string[] {
  if (isPrivatePreview(env)) return [];
  return Object.values(highlights).filter(c=>highlightPublicationDate(c,env)).map(highlightPath);
}

export function highlightSitemapEntries(env: Env = process.env): MetadataRoute.Sitemap {
  if (isPrivatePreview(env)) return [];
  const base=publicSiteUrl();
  return Object.values(highlights).flatMap(clip=>{
    const date=highlightPublicationDate(clip,env);
    return date?[{
      url:base+highlightPath(clip),
      images:[base+clip.poster],
      videos:[{title:clip.seoTitle,description:clip.description,thumbnail_loc:base+clip.poster,content_loc:base+clip.src,duration:Math.round(clip.durationSeconds),publication_date:date}],
    }]:[];
  });
}
