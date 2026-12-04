import { voiceBookingPreviewEnabled } from '@/lib/voice-booking-preview';
import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { MIHReferenceHome } from './components/MIHReferenceHome';
import { customerEveEnabled } from '@/lib/customer-eve-preview';
import { metadataForPage, publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
import { publishedBlogs, publishedHome } from '@/lib/neon-site-editor';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = metadataForPage('', { title: '', description: '' });
export default async function Home(){const [copy,posts,requestHeaders]=await Promise.all([publishedHome(),publishedBlogs(),headers()]);return <div className="public-site mih-standard"><a className="skip-link" href="#main">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }}/><MIHReferenceHome evePreview={customerEveEnabled(process.env, requestHeaders)} voicePreview={voiceBookingPreviewEnabled(requestHeaders)} editorialCopy={copy} hasFieldNotes={posts.length>0} showCredentialAssets={process.env.SHOW_CREDENTIAL_ASSETS === 'true' || (process.env.DEMO_MODE === 'true' && process.env.SHOW_CREDENTIAL_ASSETS !== 'false')}/></div>}
