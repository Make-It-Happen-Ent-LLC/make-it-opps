import { PreviewProbe } from './flagship-review/preview-probe';
import type { Metadata } from 'next';
import { StudioHome } from './components/StudioHome';
import { EveLauncher } from './components/eve/EveLauncher';
import { metadataForPage, publicPageGraph, serializeJsonLd } from '@/lib/public-seo';

export const metadata: Metadata = metadataForPage('', {title:'DJ YS',description:'Twin Cities DJ and emcee.'});

export default function Home() {
  const showCredentialAssets = process.env.SHOW_CREDENTIAL_ASSETS === 'true' ||
    (process.env.DEMO_MODE === 'true' && process.env.SHOW_CREDENTIAL_ASSETS !== 'false');
  return <div className="public-site studio-site">
    <a className="skip-link" href="#main">Skip to content</a>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(publicPageGraph('', 'DJ YS'))}}/>
    {process.env.VERCEL_ENV==='preview'&&<PreviewProbe/>}<StudioHome showCredentialAssets={showCredentialAssets}/>
    <EveLauncher channel="customer" enabled={process.env.DJYS_EVE_ENABLED === 'true'}/>
  </div>;
}
