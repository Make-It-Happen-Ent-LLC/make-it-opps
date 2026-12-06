import type { Metadata } from 'next';
import { StudioHome } from './components/StudioHome';
import { EveLauncher } from './components/eve/EveLauncher';
import { metadataForPage, publicIdentityGraph, serializeJsonLd } from '@/lib/public-seo';
export const metadata: Metadata = metadataForPage('', { title: '', description: '' });
export default function Home(){return <div className="public-site studio-site"><a className="skip-link" href="#main">Skip to content</a><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(publicIdentityGraph()) }}/><StudioHome showCredentialAssets={process.env.SHOW_CREDENTIAL_ASSETS === 'true' || (process.env.DEMO_MODE === 'true' && process.env.SHOW_CREDENTIAL_ASSETS !== 'false')}/><EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'} /></div>}
