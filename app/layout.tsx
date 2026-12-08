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

const campaignFinishCss = [
  "/* DJ YS protected preview: photo-led, no shared filter or new animation. */",
  "[data-campaign-finish] .studio-site {",
  "  --finish-art:#e7bc88;",
  "  --finish-paper:#f4ecdf;",
  "  --finish-ink:#201713;",
  "  --finish-inset:clamp(22px,5.2vw,92px);",
  "  --finish-rhythm:clamp(42px,7vw,100px);",
  "}",
  "[data-campaign-finish] .studio-site:has(.st-route-sports) {--finish-art:#a6d8e6;--finish-paper:#eaf0ee;--finish-ink:#10222a}",
  "[data-campaign-finish] .studio-site:has(.st-route-corporate-events) {--finish-art:#f0ab79;--finish-paper:#f5eee0;--finish-ink:#38221c}",
  "[data-campaign-finish] .studio-site:has(.st-route-live) {--finish-art:#e9ae78;--finish-paper:#f5eade;--finish-ink:#2b1713}",
  "[data-campaign-finish] .studio-site:has(.st-route-music) {--finish-art:#d8d9eb;--finish-paper:#edeaf1;--finish-ink:#201a27}",
  "[data-campaign-finish] .studio-site:has(.st-route-about) {--finish-art:#d2ba9c;--finish-paper:#f5eee3;--finish-ink:#28211c}",
  "[data-campaign-finish] .studio-site:has(.st-wedding) {--finish-art:#f3d3b6;--finish-paper:#f7eee4;--finish-ink:#351f21}",
  "[data-campaign-finish] .studio-site :is(.st-route-intro,.st-route-gallery,.st-route-details,.st-wedding-overture,.st-wedding-care,.st-wedding-moments,.st-approach,.st-experiences).st-paper {",
  "  background:var(--finish-paper);color:var(--finish-ink)",
  "}",
  "[data-campaign-finish] .studio-site .st-label {",
  "  font-size:clamp(11px,1.1vw,13px);gap:1rem;letter-spacing:.09em;line-height:1.45;max-width:45ch",
  "}",
  "[data-campaign-finish] .studio-site .st-label>span {opacity:.82;font-variant-numeric:tabular-nums}",
  "[data-campaign-finish] .studio-site :is(.st-route-intro,.st-wedding-overture,.st-approach) {",
  "  padding-block:var(--finish-rhythm);padding-inline:var(--finish-inset)",
  "}",
  "[data-campaign-finish] .studio-site :is(.st-route-intro,.st-wedding-overture,.st-approach) h2 {",
  "  margin-block:clamp(14px,2vw,31px) .27em;line-height:.99",
  "}",
  "[data-campaign-finish] .studio-site :is(.st-route-intro,.st-wedding-overture,.st-approach) p:not(.st-label) {",
  "  max-width:58ch;font-size:clamp(16px,1.35vw,20px);line-height:1.6",
  "}",
  "[data-campaign-finish] .studio-site .st-route-heading {",
  "  width:min(100%,1320px);padding-inline-start:clamp(0px,1.6vw,30px);border-inline-start:1px solid var(--finish-art);",
  "}",
  "[data-campaign-finish] .studio-site .st-route-heading>div {border-top-color:#fff7e37a}",
  "[data-campaign-finish] .studio-site .st-route-heading p,[data-campaign-finish] .studio-site .st-wedding-hero-copy p {text-wrap:pretty}",
  "[data-campaign-finish] .studio-site .st-route-sports .st-route-heading h1 {letter-spacing:-.045em}",
  "[data-campaign-finish] .studio-site .st-route-corporate-events .st-route-heading h1 {font-size:clamp(60px,9.3vw,159px)}",
  "[data-campaign-finish] .studio-site .st-route-about .st-route-heading h1 em {text-transform:none}",
  "[data-campaign-finish] .studio-site .st-route-gallery {gap:clamp(12px,2.3vw,36px);padding-inline:var(--finish-inset)}",
  "[data-campaign-finish] .studio-site .st-route-gallery figcaption {border-top:1px solid #21171332;font-size:clamp(12px,1.15vw,15px);padding-top:.7em}",
  "[data-campaign-finish] .studio-site :is(.st-route-close,.st-close) .st-label {color:var(--finish-art)}",
  "[data-campaign-finish] .studio-site :is(.st-route-close,.st-close) h2 {max-width:17ch;margin-block:.14em .38em}",
  "[data-campaign-finish] .studio-site .st-button {min-height:48px;letter-spacing:0;font-size:clamp(13px,1.05vw,15px)}",
  "[data-campaign-finish] .studio-site .st-footer {border-top:1px solid #d8b99167}",
  "[data-campaign-finish] .studio-site .st-footer nav a {min-height:35px;display:inline-flex;align-items:center}",
  "[data-campaign-finish] .studio-site .flagship-booking {accent-color:#e0b18a}",
  "[data-campaign-finish] .studio-site .flagship-booking :is(input:not([type='checkbox'],[type='radio']),select,textarea) {min-height:48px;font-size:16px}",
  "[data-campaign-finish] .studio-site .flagship-booking :is(input,select,textarea,button):focus-visible {outline:2px solid #f2bc8f;outline-offset:3px}",
  "[data-campaign-finish] .finish-mic {",
  "  background:radial-gradient(ellipse at 65% 26%,#422819,#211610 48%,#14100f 75%);",
  "}",
  "[data-campaign-finish] .studio-site .finish-mic .st-route-shade {",
  "  background:linear-gradient(0deg,#160f0deb,transparent 60%),linear-gradient(90deg,#160f0d78,transparent 72%)",
  "}",
  "[data-campaign-finish] .finish-mic .finish-cutout {",
  "  position:absolute;inset:0 0 0 auto;width:66%;height:100%;pointer-events:none;",
  "  background:url('/media/owner-selects/microphone-cutout.png') right top/cover no-repeat;z-index:1;",
  "  mask-image:linear-gradient(0deg,transparent,black 42%);",
  "}",
  "[data-campaign-finish] .finish-mic .st-route-heading {position:relative;z-index:0}",
  "[data-campaign-finish] .finish-mic .st-route-heading>div,[data-campaign-finish] .finish-mic .st-route-scroll {position:relative;z-index:2}",
  "[data-campaign-finish] .finish-mic .st-route-media>img {filter:saturate(.88) brightness(.72)}",
  "@media(max-width:760px) {",
  "  [data-campaign-finish] .studio-site .st-route-heading {padding-inline-start:12px}",
  "  [data-campaign-finish] .studio-site .st-route-heading h1 {font-size:clamp(46px,15vw,88px)}",
  "  [data-campaign-finish] .studio-site .st-route-corporate-events .st-route-heading h1 {font-size:clamp(48px,13.8vw,80px)}",
  "  [data-campaign-finish] .studio-site .st-route-heading>div {margin-top:18px;gap:16px;padding-top:14px}",
  "  [data-campaign-finish] .studio-site .st-route-heading p {font-size:15px;line-height:1.45}",
  "  [data-campaign-finish] .studio-site .st-route-nav>a {font-size:12px}",
  "  [data-campaign-finish] .finish-mic .finish-cutout {width:100%;opacity:.86;mask-image:linear-gradient(0deg,transparent 19%,black 69%)}",
  "  [data-campaign-finish] .finish-mic .st-route-heading {z-index:2}",
  "}",
].join('\n');

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const campaignFinish = process.env.VERCEL_ENV === 'preview';
  return <html lang="en"><body data-campaign-finish={campaignFinish ? '' : undefined}>{campaignFinish && <style>{campaignFinishCss}</style>}<FlagshipAudioProvider clips={configuredClips(process.env.DJYS_FLAGSHIP_AUDIO_ROOMS,process.env.DJYS_FLAGSHIP_AUDIO_MIXES)}>{children}</FlagshipAudioProvider><FlagshipScrollReset /><RoomContext /><ConversionEvents /></body></html>;
}

