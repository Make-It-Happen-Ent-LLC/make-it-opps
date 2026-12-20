import type { Metadata } from 'next';
import { MIHReferenceHome } from './components/MIHReferenceHome';
import { EveLauncher } from './components/eve/EveLauncher';
import { metadataForPage, publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
import { publishedBlogs, publishedHome } from '@/lib/neon-site-editor';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = metadataForPage('', { title: '', description: '' });
export default async function Home(){const [copy,posts]=await Promise.all([publishedHome(),publishedBlogs()]);return <div className="public-site mih-standard"><link rel="preload" as="image" href="/media/arena-hero-poster.webp" fetchPriority="high" /><link rel="preload" as="font" type="font/woff2" href="/fonts/demo/anton-latin.woff2" crossOrigin="anonymous" /><link rel="preload" as="font" type="font/woff2" href="/fonts/demo/instrument-sans-latin.woff2" crossOrigin="anonymous" /><a className="skip-link" href="#main">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }}/><MIHReferenceHome editorialCopy={copy} hasFieldNotes={posts.length>0} showCredentialAssets={process.env.SHOW_CREDENTIAL_ASSETS === 'true' || (process.env.DEMO_MODE === 'true' && process.env.SHOW_CREDENTIAL_ASSETS !== 'false')}/>{process.env.DJYS_EVE_ENABLED === 'true' && <EveLauncher channel="customer" enabled />}</div>}
