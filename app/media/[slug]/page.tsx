import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SiteHeader } from '@/app/components/SiteHeader';
import { SiteFooter } from '@/app/components/SiteFooter';
import { highlightBySlug, highlightMetadata, highlightVideoGraph } from '@/lib/performance-highlights';
import { publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
import styles from '@/app/components/PerformanceHighlight.module.css';

export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const clip=highlightBySlug((await params).slug);
  return clip?highlightMetadata(clip):{title:'Video not found',robots:{index:false,follow:false}};
}

export default async function HighlightWatchPage({params}:Props){
  const clip=highlightBySlug((await params).slug);
  if(!clip) notFound();
  const graph=highlightVideoGraph(clip);
  return <div className="public-site">
    <a className="skip-link" href="#main">Skip to content</a>
    {graph&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(publicIdentityGraph())}}/>}
    {graph&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(graph)}}/>}
    <SiteHeader/>
    <main id="main" className={styles.watchPage}>
      <div className={styles.watchInner}>
        <h1>{clip.seoTitle.split(' | ')[0]}</h1>
        <figure className={styles.figure}>
          <video controls playsInline preload="metadata" width={clip.width} height={clip.height} poster={clip.poster} aria-label={clip.seoTitle}>
            <source src={clip.src} type="video/mp4"/>
            Your browser does not support embedded video. <a href={clip.src}>Open the film.</a>
          </video>
          <figcaption><span>{clip.label}</span><span>{clip.duration}</span></figcaption>
        </figure>
        <p>{clip.description}</p>
        <Link className={styles.watchLink} href={'/'+clip.route}>{clip.serviceLabel}</Link>
      </div>
    </main>
    <SiteFooter/>
  </div>;
}
