import type { Metadata } from 'next';
import { CinemaHome } from './components/CinemaHome';
import { isIntegratedReview } from '@/lib/review-navigation';
import { MIHReferenceHome } from './components/MIHReferenceHome';
import { EveLauncher } from './components/eve/EveLauncher';
import { metadataForPage, publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
import { publishedBlogs, publishedHome } from '@/lib/neon-site-editor';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = metadataForPage('', { title: '', description: '' });
export default async function Home(){if(isIntegratedReview(process.env.VERCEL_ENV,process.env.VERCEL_GIT_COMMIT_REF)) return <div className="public-site"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }}/><CinemaHome/><EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'}/></div>;const [copy,posts]=await Promise.all([publishedHome(),publishedBlogs()]);return <div className="public-site mih-standard"><a className="skip-link" href="#main">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }}/><MIHReferenceHome editorialCopy={copy} hasFieldNotes={posts.length>0} showCredentialAssets={process.env.SHOW_CREDENTIAL_ASSETS === 'true' || (process.env.DEMO_MODE === 'true' && process.env.SHOW_CREDENTIAL_ASSETS !== 'false')}/><EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} /></div>}
