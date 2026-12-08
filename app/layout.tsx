import { FlagshipAudioProvider } from './components/FlagshipAudio';
import { configuredClips } from '@/lib/flagship-audio';
import type { Metadata, Viewport } from 'next';
import { publicSiteUrl } from '@/lib/public-seo';
import './fonts.css';
import { ConversionEvents } from './components/ConversionEvents';
import { RoomContext } from './components/RoomContext';
import './globals.css';
import './public-v2.css';
import './archive.css';
import './home-v4.css';
import './duo-home.css';
import './admin-v2.css';
import './cinema.css';
import './setlist.css';
import './flagship.css';
import './restored.css';
import './polish.css';
import './impeccable.css';
import './noma.css';
import './editorial.css';
import './event-world.css';
import './published-credentials.css';
import './marquee-wedding-refinement.css';
import './demo-type-entrance.css';
import './mih-services-reviews.css';
import './official-videos.css';
import './public-header.css';
import './refinement.css';
import './mih-reference.css';
import './build-polish.css';
import './design-tokens.css';
import './auth-brand.css';
import './eve-launcher.css';
import './launch-fixes.css';
import './studio.css';
import './cinema-sequence.css';
import './artist-world.css';
import './brand-media.css';
import './launch-polish.css';
import './flagship-national.css';
import './flagship-editorial.css';
import './flagship-hero-recovery.css';
import { FlagshipScrollReset } from './components/FlagshipScrollReset';

export const metadata: Metadata = {
  metadataBase: new URL(publicSiteUrl()),
  title: { default: 'DJ YS | Make the Room Move.', template: '%s | DJ YS' },
  description: 'DJ YS pairs sharp planning with live crowd instinct for Twin Cities weddings, corporate events, and stages that never feel prepackaged.',
  applicationName: 'DJ YS',
  icons: { icon: '/favicon.ico', shortcut: '/favicon.ico', apple: '/apple-touch-icon.png' },
  manifest: '/site.webmanifest',
  openGraph: { type: 'website', siteName: 'DJ YS', title: 'DJ YS | Make the Room Move.', description: 'Sharp planning. Live crowd instinct. Real rooms, real stages, real nights.', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'DJ YS performing for a live outdoor crowd' }] },
  twitter: { card: 'summary_large_image', title: 'DJ YS | Make the Room Move.', description: 'Sharp planning. Live crowd instinct. Real rooms, real stages, real nights.', images: ['/og.png'] },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#07050b' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><FlagshipAudioProvider clips={configuredClips(process.env.DJYS_FLAGSHIP_AUDIO_ROOMS,process.env.DJYS_FLAGSHIP_AUDIO_MIXES)}>{children}</FlagshipAudioProvider><FlagshipScrollReset /><RoomContext /><ConversionEvents /></body></html>;
}
