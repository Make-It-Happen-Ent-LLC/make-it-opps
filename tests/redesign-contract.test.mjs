import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {bookingEventType} from '../lib/booking-context.ts';
import {djYsPages} from '../lib/djys-pages.ts';
const read=path=>readFileSync(path,'utf8');
test('refinement preserves the original public composition cascade without the rejected redesign',()=>{const layout=read('app/layout.tsx');for(const css of ['noma','restored','public-v2','polish','impeccable','setlist','event-world','demo-type-entrance','official-videos','public-header','fonts','admin-v2','refinement'])assert.ok(layout.includes(`'./${css}.css'`),css);for(const css of ['public-system','operations','base'])assert.ok(!layout.includes(`'./${css}.css'`));const css=read('app/refinement.css');assert.doesNotMatch(css,/\.nm-hero\s*\{|\.px-hero\s*\{|font-style:\s*normal|\.nm-mosaic\s*\{|\.nm-process\s*\{/)});
test('original distinct heroes, scene changes, accordion and process choreography remain intact',()=>{const home=read('app/components/NomaJourney.tsx');for(const token of ['useNomaMotion(root,setProcess)','<DemoEntrance','<MonogramReveal','<ScrollController','currentFrame.brand','nm-collapse','nm-process-panels','nm-frame-picker','nm-footer'])assert.ok(home.includes(token),token);const wedding=read('app/components/WeddingExperience.tsx');assert.match(wedding,/Your people\./);assert.match(wedding,/your night\./);assert.doesNotMatch(wedding,/<em>Love\.<\/em><span>AT FULL<\/span><span>VOLUME\.<\/span>/);assert.equal(djYsPages.about.headline,'One instinct. Every room.');assert.equal(djYsPages['corporate-events'].headline,'Hit every cue. Move the room.');});
test('credential motion preserves safe controls and qualified source context without ornamental stars or a dead anchor',()=>{const marquee=read('app/components/CredentialMarquee.tsx');const text=marquee+read('app/components/PublishedCredentials.tsx');assert.doesNotMatch(text,/Obama|100\+|✳|href="#published-credentials-title"/);assert.match(text,/sportplaylists.com/);assert.match(marquee,/href="\/press#published-credentials-title"/);assert.match(marquee,/aria-pressed=\{paused\}/);assert.match(marquee,/ys-marquee-divider/);});
test('owner-cropped wedding hero stays authentic with mobile dip crop and wedding booking context',()=>{const source=read('app/components/WeddingExperience.tsx');assert.match(source,/weddings\/owner\/first-dance-brick-1280\.webp/);assert.match(source,/weddings\/owner\/first-dance-dip-1280\.webp/);assert.match(source,/nl-wedding-hero/);assert.match(source,/nl-wedding-hero-plate|WeddingHeroAtmosphere/);assert.doesNotMatch(source,/nl-wedding-jordan-chip/);assert.doesNotMatch(source,/generated-wedding|ys-hero-grid|wedding-dj-smile-adobe-portrait|owner-drop-2026-12-07/);assert.match(source,/initialEventType="Wedding"/);});
test('all service query contexts preserve server event type strings and reject malformed inputs',()=>{for(const [query,event] of Object.entries({wedding:'Wedding',corporate:'Corporate event',sports:'Sports / Arena',artist:'Artist / Live Performance',nightlife:'Nightlife / Club',private:'Private event',other:'Other'}))assert.equal(bookingEventType(query),event);for(const value of [undefined,'<script>',['wedding','corporate']])assert.equal(bookingEventType(value),'');assert.equal(djYsPages.sports.ctaHref,'/booking?event=sports');});
test('new media has traceable provenance, matching hashes and review-only status',()=>{const manifest=JSON.parse(read('docs/redesign-media-provenance.json'));assert.equal(manifest.publicLaunchApproved,false);assert.ok(manifest.assets.length>=14);for(const asset of manifest.assets){assert.match(asset.sourceUrl,/^https:\/\/drive.google.com\/file\/d\//);for(const file of asset.deliveries){assert.ok(existsSync(file.path));assert.equal(createHash('sha256').update(readFileSync(file.path)).digest('hex'),file.sha256)}}});
test('responsive Drive utility retains native variants without another image service',()=>{const img=read('app/components/ResponsiveImage.tsx');assert.match(img,/-480.webp 480w/);assert.match(img,/-768.webp 768w/);assert.match(img,/sizes=\{props.sizes/);});
test('controller retains the original dynamic canvas and poster with safe motion fallbacks',()=>{const source=read('app/components/ScrollController.tsx');for(const token of ['ControllerCanvas','CanvasErrorBoundary','prefers-reduced-motion','document.hidden','saveData','djys-flx10-poster.webp','IntersectionObserver'])assert.ok(source.includes(token),token);assert.match(read('app/components/ControllerCanvas.tsx'),/frameloop="demand"/);});
test('ambient films preserve original playback, explicit controls and offscreen/reduced-motion safety',()=>{const source=read('app/components/ScrollVideo.tsx');for(const token of ['pausedByVisitor','prefers-reduced-motion','document.hidden','saveData','IntersectionObserver','muted loop playsInline'])assert.ok(source.includes(token),token);assert.match(read('app/components/MediaArchive.tsx'),/aria-pressed=\{filter ===/);});
test('booking has one visible heading, privacy context and tracked query CTAs',()=>{assert.match(read('app/components/AvailabilityForm.tsx'),/<Heading id="availability-title">/);assert.match(read('app/components/AvailabilityForm.tsx'),/Privacy notice/);assert.match(read('app/components/PublicExperiencePage.tsx'),/headingAs="h1"/);assert.doesNotMatch(read('app/components/PublicExperiencePage.tsx'),/<h1 className="sr-only">Book DJ YS/);assert.match(read('app/components/ConversionEvents.tsx'),/booking\|contact/);assert.match(read('app/restored.css'),/\.booking-intro :is\(h1,h2\)/);});
test('portal no-booking state is actionable and failed mutations keep typed fields',()=>{const source=read('app/components/portal/ClientPortal.tsx');assert.match(source,/No event is linked to this account/);assert.match(source,/mutationPending.current/);assert.equal((source.match(/if \(saved\) form.reset\(\)/g)||[]).length,2);assert.ok(source.includes('<QuestionnaireView key={`${snapshot.clientGroup.id}:${booking.id}`}'));
assert.match(source,/expectedVersion/);assert.doesNotMatch(source,/\}\); form.reset\(\)/);});

test('proof-film controls keep intrinsic height and secondary corporate crop preserves the face',()=>{const css=read('app/refinement.css');assert.match(css,/\.public-site \.px-proof-grid \.scroll-video-control\s*\{[^}]*top: auto;[^}]*height: 44px;/);assert.match(css,/\[data-media-slot="corporate-events-proof-2"\] img \{ object-position: 50% 12%; \}/);});

test('restored room accordion has an explicit high-contrast surface without relying on missing photos',()=>{const css=read('app/refinement.css');assert.match(css,/\.public-site \.nm-service \{ background-color: #151310; color: #f3ede3;/);assert.match(css,/\.public-site \.nm-service \.nm-mono b \{ color: #e8be6a;/);});

test('supporting typography and inactive planning names remain readable without changing display identity',()=>{
 const css=read('app/refinement.css');
 for(const selector of ['.nm-hero-description','.nm-about-copy h3','.nm-facts dd','.nm-faq-list h3 > button','.nm-process-panels h3']){
  const rule=css.slice(css.indexOf(`.public-site ${selector} {`)).split('}')[0];
  assert.match(rule,/font-family: var\(--public-body\)/,selector);
 }
 assert.match(css,/\.public-site \.nm-process-panels h3 \{[^}]*opacity: 1;[^}]*transform: none;/);
 assert.match(css,/\.public-site \.nm-process-panels article\.is-active > button \{ justify-content: flex-start;/);
 assert.match(css,/\.public-site \.nm-process-panels article\.is-active h3 \{ margin-top: 0; margin-bottom: 0;/);
 assert.match(css,/\.public-site \.nm-faq-list h3 > button > \.nm-mono \{ color: #795519;/);
 assert.match(css,/\.public-site :is\(a\.nm-link, a\.nm-header-cta, button\.nm-menu-button\) \{[^}]*font-family: var\(--public-body\);/);
 const home=read('app/components/NomaJourney.tsx');
 assert.match(home,/More than music\.<br\/><em>A feel for the room\.<\/em>/);
 assert.match(home,/<Reveal as="h3">Meet Jordan Townsend\.<\/Reveal>/);
});

test('live film keeps its authentic source and uses a traceable uncropped portrait poster',()=>{
 const home=read('app/components/NomaJourney.tsx'),css=read('app/refinement.css');
 assert.match(home,/<video controls playsInline preload="none" poster="\/media\/archive\/poster-14-crowd.jpg"/);
 assert.match(home,/<source src="\/media\/archive\/reel-14.mp4"/);
 assert.match(css,/\.public-site \.nm-film video \{[^}]*aspect-ratio: 9 \/ 16;[^}]*object-fit: contain;/);
 const placement=JSON.parse(read('docs/REFINEMENT_MEDIA_PLACEMENT.json')).changes.find(asset=>asset.slot==='home-live-film');
 assert.equal(placement.sourceFrameSeconds,5);
 assert.equal(createHash('sha256').update(readFileSync('public'+placement.asset)).digest('hex'),placement.sha256);
});
