import { voiceBookingPreviewEnabled } from '@/lib/voice-booking-preview';
import type { Metadata } from 'next';
import { MIHReferenceHome } from './components/MIHReferenceHome';
import { EveLauncher } from './components/eve/EveLauncher';
import { metadataForPage, publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
import { publishedBlogs, publishedHome } from '@/lib/neon-site-editor';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = metadataForPage('', { title: '', description: '' });
export default async function Home(){const [copy,posts]=await Promise.all([publishedHome(),publishedBlogs()]);return <div className="public-site mih-standard"><a className="skip-link" href="#main">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }}/><MIHReferenceHome voicePreview={voiceBookingPreviewEnabled()} editorialCopy={copy} hasFieldNotes={posts.length>0} showCredentialAssets={process.env.SHOW_CREDENTIAL_ASSETS === 'true' || (process.env.DEMO_MODE === 'true' && process.env.SHOW_CREDENTIAL_ASSETS !== 'false')}/><EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} /></div>}
