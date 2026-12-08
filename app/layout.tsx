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
  "/* Preview-only: a single low-opacity optical fragment per route, over photo edges. */",
  "body[data-campaign-finish] .studio-site :is(.st-route-heading,.st-wedding-hero-copy) {",
  "  text-shadow:0 2px 3px #100d0caa,0 4px 18px #100d0c70;",
  "}",
  "body[data-campaign-finish] .studio-site :is(.st-route-heading .st-button,.st-wedding-hero-copy .st-button) {",
  "  text-shadow:none;",
  "}",
  "@media (min-width:900px) {",
  "  body[data-campaign-finish] .studio-site :is(.st-route-hero .st-route-media,.st-wedding-hero .st-wedding-hero-media) {",
  "    isolation:isolate;",
  "  }",
  "  body[data-campaign-finish] .studio-site :is(.st-route-hero .st-route-media,.st-wedding-hero .st-wedding-hero-media)::after {",
  "    content:var(--optical-content,none);",
  "    position:absolute;",
  "    z-index:1;",
  "    inset:var(--optical-inset,auto);",
  "    width:clamp(108px,17vw,250px);",
  "    aspect-ratio:1.2;",
  "    pointer-events:none;",
  "    background:var(--optical-mark) center / contain no-repeat;",
  "    opacity:var(--optical-opacity,.19);",
  "    mix-blend-mode:screen;",
  "    transform:var(--optical-transform,none);",
  "    mask-image:var(--optical-mask);",
  "  }",
  "  /* Wedding: ballroom floor on camera-right, below the couple and guest sightlines. */",
  "  body[data-campaign-finish] .studio-site .st-wedding-hero .st-wedding-hero-media {",
  "    --optical-content:\"\"; --optical-mark:url('/media/owner-selects/mih-chrome-320.png');",
  "    --optical-inset:auto -3% 7% auto; --optical-transform:rotate(-12deg) scaleY(-.55);",
  "    --optical-opacity:.22; --optical-mask:linear-gradient(145deg,transparent 32%,#000 70%,transparent 100%);",
  "  }",
  "  /* Corporate: truck lower paint and wet pavement, not the person or Red Bull wordmark. */",
  "  body[data-campaign-finish] .studio-site .st-route-corporate-events .st-route-hero .st-route-media {",
  "    --optical-content:\"\"; --optical-mark:url('/media/owner-selects/mih-chrome-320.png');",
  "    --optical-inset:auto -5% 17% auto; --optical-transform:skewX(-18deg) scaleY(.58);",
  "    --optical-opacity:.21; --optical-mask:linear-gradient(90deg,transparent 28%,#000 76%);",
  "  }",
  "  /* Sports: a cold reflection in the left rink glass; the skater stays centered. */",
  "  body[data-campaign-finish] .studio-site .st-route-sports .st-route-hero .st-route-media {",
  "    --optical-content:\"\"; --optical-mark:url('/media/owner-selects/ys-gold.png');",
  "    --optical-inset:10% auto auto -6%; --optical-transform:skewY(-10deg) scaleX(.92);",
  "    --optical-opacity:.24; --optical-mask:linear-gradient(90deg,#000 12%,transparent 85%);",
  "  }",
  "  /* Live: warm spill in empty stage-left space, never across the microphone portrait. */",
  "  body[data-campaign-finish] .studio-site .st-route-live .st-route-hero .st-route-media {",
  "    --optical-content:\"\"; --optical-mark:url('/media/owner-selects/ys-gold.png');",
  "    --optical-inset:8% auto auto -4%; --optical-transform:rotate(16deg) scaleX(.92);",
  "    --optical-opacity:.24; --optical-mask:linear-gradient(120deg,#000 16%,transparent 80%);",
  "  }",
  "  /* Music: tabletop sheen at the bottom edge, leaving the decks legible. */",
  "  body[data-campaign-finish] .studio-site .st-route-music .st-route-hero .st-route-media {",
  "    --optical-content:\"\"; --optical-mark:url('/media/owner-selects/ys-gold.png');",
  "    --optical-inset:auto -4% 9% auto; --optical-transform:rotate(13deg) scaleY(-.65);",
  "    --optical-opacity:.23; --optical-mask:linear-gradient(160deg,transparent 22%,#000 71%);",
  "  }",
  "  /* About: warm lateral spill along the gold fixtures, away from the face. */",
  "  body[data-campaign-finish] .studio-site .st-route-about .st-route-hero .st-route-media {",
  "    --optical-content:\"\"; --optical-mark:url('/media/owner-selects/ys-gold.png');",
  "    --optical-inset:9% auto auto -5%; --optical-transform:rotate(-17deg);",
  "    --optical-opacity:.24; --optical-mask:linear-gradient(100deg,#000 15%,transparent 78%);",
  "  }",
  "  /* Default to a still. A legacy scene animation never inherits these optical layers. */",
  "  @media (prefers-reduced-motion:reduce) {",
  "    body[data-campaign-finish] .studio-site :is(.st-route-hero .st-route-media,.st-wedding-hero .st-wedding-hero-media)::after {",
  "      animation:none; transition:none;",
  "    }",
  "  }",
  "}",
  "",
  "/* Preview-only book now module; original navigation and complete booking page remain available. */",
  "[data-campaign-finish] .studio-site .hero-booking{width:min(100%,394px);text-shadow:none;position:relative;z-index:8}",
  "[data-campaign-finish] .studio-site .hero-booking-trigger,[data-campaign-finish] .studio-site .hero-booking-primary{display:inline-flex;align-items:center;justify-content:space-between;gap:22px;min-height:48px;padding:10px 18px;background:#fff2df;color:#20140f;border:1px solid #fff2df;font-weight:800;font-size:15px}",
  "[data-campaign-finish] .studio-site .hero-booking-trigger:hover,[data-campaign-finish] .studio-site .hero-booking-primary:hover{background:#f0c89e;color:#20140f}",
  "[data-campaign-finish] .studio-site .hero-booking-panel[hidden]{display:none}",
  "[data-campaign-finish] .studio-site .hero-booking-panel{background:#211713f5;border:1px solid #af8d70;color:#fff4e7;padding:15px 16px;width:100%}",
  "[data-campaign-finish] .studio-site .hero-booking-panel h2{font:800 26px/.99 'DJ YS Display',system-ui,sans-serif;margin:.15em 0 .35em;color:inherit}",
  "[data-campaign-finish] .studio-site .hero-booking-panel :is(input,select,button){font:inherit;min-height:44px;box-sizing:border-box}",
  "[data-campaign-finish] .studio-site .hero-booking-panel :is(input,select){width:100%;color:#fff4e7;background:#30231d;border:1px solid #9c7960;padding:8px}",
  "[data-campaign-finish] .studio-site .hero-booking-header{display:flex;justify-content:space-between;align-items:start;gap:8px}",
  "[data-campaign-finish] .studio-site .hero-booking-progress{font-size:12px;color:#f2c6a0}",
  "[data-campaign-finish] .studio-site .hero-booking-close{border:1px solid #a78b736c;background:transparent;min-width:44px;font-size:24px}",
  "[data-campaign-finish] .studio-site .hero-booking-fields{display:grid;gap:7px}",
  "[data-campaign-finish] .studio-site .hero-booking-fields label{display:grid;gap:3px;font-size:13px;font-weight:700}",
  "[data-campaign-finish] .studio-site .hero-booking-fields small{font-size:12px;color:#ead1ba}",
  "[data-campaign-finish] .studio-site .hero-booking-fields .hero-booking-flexible{display:flex;align-items:center;gap:9px}",
  "[data-campaign-finish] .studio-site .hero-booking-flexible input{width:19px;min-height:19px}",
  "[data-campaign-finish] .studio-site .hero-booking-actions{display:flex;gap:9px;margin-top:10px;align-items:center}",
  "[data-campaign-finish] .studio-site .hero-booking-actions button:not(.hero-booking-primary){background:none;border:1px solid #ab927e;padding:8px 13px}",
  "[data-campaign-finish] .studio-site .hero-booking-actions .hero-booking-primary{color:#20140f}",
  "[data-campaign-finish] .studio-site .hero-booking :focus-visible{outline:2px solid #ffd89e;outline-offset:3px}",
  "[data-campaign-finish] .studio-site .st-route-heading:has(.hero-booking[data-open=true])>div,",
  "[data-campaign-finish] .studio-site .st-wedding-hero-copy:has(.hero-booking[data-open=true])>div{align-items:start}",
  "[data-campaign-finish] .studio-site .cn-frame[data-active=true]:has(.hero-booking[data-open=true]) .cn-headline{top:13%}",
  "[data-campaign-finish] .studio-site .cn-frame:has(.hero-booking[data-open=true]) .cn-links{display:block}",
  "[data-campaign-finish] .studio-site .cn-frame:has(.hero-booking[data-open=true]) :is(.cn-scene-link,.cn-reassurance){display:none}",
  "[data-campaign-finish] .studio-site :is(.finish-archive,.finish-archive figure){margin:0}",
  "[data-campaign-finish] .studio-site .finish-archive{display:grid;grid-template-columns:minmax(0,1.48fr) minmax(0,.72fr);align-items:end;gap:clamp(20px,4vw,64px);padding:clamp(34px,7vw,96px) var(--finish-inset);background:#1c1512;color:#fff1e0}",
  "[data-campaign-finish] .studio-site .finish-archive figure{min-width:0}",
  "[data-campaign-finish] .studio-site .finish-archive img{display:block;width:100%;max-height:610px;object-fit:contain;background:#130e0b}",
  "[data-campaign-finish] .studio-site .finish-archive h2{font:800 clamp(40px,7vw,108px)/.95 'DJ YS Display',system-ui,sans-serif;letter-spacing:-.025em;margin:.18em 0}",
  "[data-campaign-finish] .studio-site .finish-archive figcaption{padding-top:9px;font-size:13px;color:#efcfb0}",
  "[data-campaign-finish] .studio-site .finish-archive-details p{font-size:16px;max-width:38ch}",
  "@media(max-width:760px){",
  "  [data-campaign-finish] .studio-site .finish-archive{grid-template-columns:1fr;gap:23px}",
  "  [data-campaign-finish] .studio-site :is(.st-route-hero,.st-wedding-hero):has(.hero-booking[data-open=true]){min-height:950px;height:auto;padding-top:clamp(375px,57svh,575px);justify-content:end}",
  "  [data-campaign-finish] .studio-site .cn-sequence:has(.hero-booking[data-open=true]){height:auto}",
  "  [data-campaign-finish] .studio-site .cn-stage:has(.hero-booking[data-open=true]){min-height:calc(min(52svh,420px) + 610px);height:auto}",
  "  [data-campaign-finish] .studio-site .cn-frame:has(.hero-booking[data-open=true]) .cn-film-field{height:min(54svh,434px)}",
  "  [data-campaign-finish] .studio-site .cn-frame[data-active=true]:has(.hero-booking[data-open=true]) .cn-headline{top:calc(min(52svh,420px) + 6px)}",
  "}",
  "[data-campaign-finish] .studio-site .cn-frame[data-scene='2'] .cn-film::before{",
  " content:\"\";position:absolute;z-index:4;inset:16% auto auto 16%;",
  " width:clamp(81px,13vw,187px);aspect-ratio:683/950;pointer-events:none;",
  " background:url('/media/owner-selects/ys-gold.png') center/contain no-repeat;",
  " opacity:.58;mix-blend-mode:screen;",
  "}",
  "@media(max-width:760px){",
  " [data-campaign-finish] .studio-site .cn-frame[data-scene='2'] .cn-film::before{inset:21% auto auto 9%;width:clamp(44px,13vw,88px)}",
  "}",
  "[data-campaign-finish] .studio-site .campaign-optics{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;mix-blend-mode:screen}",
  "[data-campaign-finish] .studio-site .cn-frame .campaign-optics{z-index:2}",
  "[data-campaign-finish] .studio-site :is(.st-route-heading,.st-wedding-hero-copy,.st-route-scroll){position:relative;z-index:2}",
  "[data-campaign-finish] .studio-site .finish-mic .st-route-heading{z-index:0}",
  "[data-campaign-finish] .studio-site .finish-mic:has(.hero-booking[data-open=true]) .st-route-heading{z-index:2}",
  "[data-campaign-finish] .studio-site .finish-mic:has(.hero-booking[data-open=true]) .finish-cutout{opacity:.82}",
  "@media(max-width:760px){[data-campaign-finish] .studio-site .finish-mic .st-route-heading{z-index:2}}",
  "@media(prefers-reduced-motion:reduce){[data-campaign-finish] .studio-site .campaign-optics{display:none}}",
].join('\n');

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const campaignFinish = process.env.VERCEL_ENV === 'preview';
  return <html lang="en"><body data-campaign-finish={campaignFinish ? '' : undefined}>{campaignFinish && <style>{campaignFinishCss}</style>}<FlagshipAudioProvider clips={configuredClips(process.env.DJYS_FLAGSHIP_AUDIO_ROOMS,process.env.DJYS_FLAGSHIP_AUDIO_MIXES)}>{children}</FlagshipAudioProvider><FlagshipScrollReset /><RoomContext /><ConversionEvents /></body></html>;
}

