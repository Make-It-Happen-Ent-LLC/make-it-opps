import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { djYsPages } from '../lib/djys-pages.ts';
import { canonicalPublicPaths, metadataForPage, serviceGraph } from '../lib/public-seo.ts';
import { bookingEventType } from '../lib/booking-context.ts';

const read = (path) => readFileSync(path, 'utf8');

test('every public route in the content spec has a page entry', () => {
  for (const key of ['weddings', 'weddings/planning-process', 'weddings/planners-and-venues', 'corporate-events', 'sports', 'live', 'live-music', 'private-events', 'make-it-happen', 'about', 'music', 'press', 'booking']) {
    assert.ok(djYsPages[key], `missing page entry: ${key}`);
  }
  assert.ok(canonicalPublicPaths.includes('/private-events'));
  assert.ok(canonicalPublicPaths.includes('/make-it-happen'));
  assert.ok(!canonicalPublicPaths.includes('/thank-you'));
  assert.ok(!canonicalPublicPaths.includes('/contact'));
});

test('private-events page carries the approved copy, CTA preset and service metadata', () => {
  const page = djYsPages['private-events'];
  assert.equal(page.label, 'PRIVATE EVENTS');
  assert.equal(page.headline, 'Your room. Your people. Your night.');
  assert.equal(page.cta, 'Plan a private event');
  assert.equal(page.ctaHref, '/booking?event=private');
  assert.equal(page.sections[0].title, 'Birthdays & family parties');
  assert.match(page.sections[1].body, /Clean versions only/);
  assert.equal(page.sections[2].points.length, 3);
  const meta = metadataForPage('private-events', page);
  assert.match(meta.title.absolute, /Private Event DJ/);
  assert.equal(meta.alternates.canonical, '/private-events');
  const service = serviceGraph('private-events');
  assert.equal(service['@type'], 'Service');
  assert.match(service.provider['@id'], /#make-it-happen$/);
});

test('every ?event= preset in the site map resolves to a stored event type', () => {
  const expected = { wedding: 'Wedding', corporate: 'Corporate event', sports: 'Sports / Arena', artist: 'Artist / Live Performance', nightlife: 'Nightlife / Club', private: 'Private event', other: 'Other' };
  assert.deepEqual(expected, Object.fromEntries(Object.keys(expected).map(key => [key, bookingEventType(key)])));
  assert.equal(bookingEventType('not-a-real-preset'), '');
  assert.equal(bookingEventType(['wedding']), '');
  for (const page of Object.values(djYsPages)) {
    const preset = page.ctaHref.match(/\?event=([a-z]+)/)?.[1];
    if (preset) assert.ok(bookingEventType(preset), `CTA ${page.ctaHref} does not resolve to an event type`);
  }
});

test('header and footer expose the site-map navigation on desktop and mobile', () => {
  const header = read('app/components/SiteHeader.tsx');
  for (const href of ['/weddings', '/corporate-events', '/sports', '/live', '/music', '/about', '/press']) {
    assert.ok(header.includes(`href="${href}"`), `header missing ${href}`);
  }
  assert.ok(header.includes("current('/press')"));
  assert.match(header, /nm-nav-socials/);
  assert.match(header, /aria-label="Primary"/);
  assert.match(header, /aria-expanded=\{open\}/);
  const footer = read('app/components/SiteFooter.tsx');
  for (const href of ['/private-events', '/weddings', '/corporate-events', '/sports', '/live', '/about', '/music', '/press', '/booking', '/contact', '/accessibility', '/privacy', '/terms']) {
    assert.ok(footer.includes(`href="${href}"`), `footer missing ${href}`);
  }
  assert.match(footer, /Two worlds\. One standard\./);
});

test('booking form matches the spec fields, budget options and visible states', () => {
  const form = read('app/components/AvailabilityForm.tsx');
  assert.match(form, /'Prefer to discuss', 'Under \$1,000', '\$1,000 – \$2,500', '\$2,500 – \$5,000', '\$5,000 – \$10,000', '\$10,000\+', 'Not sure yet'/);
  assert.equal((form.match(/<select name="budgetRange"/g) ?? []).length, 2, 'guided and continuous forms both use the budget select');
  assert.match(form, /Tell us about<br/);
  assert.match(form, /Start with what you know: the date, event, place, people, and the feeling you want the room to have\./);
  assert.match(form, /className="booking-context"/);
  assert.match(form, /role="alert"/);
  assert.match(form, /role="status"/);
  assert.match(form, /Reference: inquiry #\{status\.leadId\}/);
  assert.match(form, /form-reference/);
  assert.match(form, /thank-you\?ref=\$\{status\.leadId\}/);
  for (const field of ['firstName', 'lastName', 'email', 'phone', 'eventDate', 'eventType', 'venue', 'city', 'guestCount', 'details', 'company', 'role', 'referralSource', 'consent', 'website']) {
    assert.ok(form.includes(`name="${field}"`), `form missing field ${field}`);
  }
  for (const copy of ['Choose an event type to continue.', 'Enter a valid email address so Jordan can reply.', 'Enter your first name to continue.', 'Check the contact permission box to send your inquiry.', 'Choose a valid event date.', 'Enter a valid guest count.', 'Your details are still here.']) {
    assert.ok(form.includes(copy), `form missing validation copy: ${copy}`);
  }
});

test('thank-you page follows the post-submit spec and only claims an email when one was sent', () => {
  const page = read('app/thank-you/page.tsx');
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /Your inquiry is in the DJ YS review queue\./);
  assert.match(page, /requested date is not yet reserved/);
  for (const step of ['Review', 'Proposal', 'Planning', 'Event day']) assert.ok(page.includes(`'${step}'`), `missing step ${step}`);
  assert.match(page, /Back home/);
  assert.match(page, /Send another request/);
  assert.match(page, /\^\\d\{1,12\}\$/);
  assert.match(page, /emailed \? <p className="thank-you-receipt">A copy of your request was emailed to you\.<\/p> : null/);
});

test('music page ships an accessible lazy photo gallery with keyboard lightbox', () => {
  const gallery = read('app/components/PhotoGallery.tsx');
  const photos = gallery.match(/\{ src: '\/media\//g) ?? [];
  assert.ok(photos.length >= 9 && photos.length <= 12, `expected 9–12 curated photos, found ${photos.length}`);
  assert.equal((gallery.match(/alt: '/g) ?? []).length, photos.length, 'every gallery photo needs alt text');
  assert.match(gallery, /loading="lazy"/);
  assert.match(gallery, /role="dialog"/);
  assert.match(gallery, /aria-modal="true"/);
  assert.match(gallery, /ArrowRight/);
  assert.match(gallery, /ArrowLeft/);
  assert.match(gallery, /Escape/);
  assert.match(gallery, /openerRef\.current\?\.focus\(\)/);
  assert.match(gallery, /pg-counter/);
  assert.doesNotMatch(gallery, /generated-wedding|weddings\/creative/, 'no illustrative imagery in the booth gallery');
  const page = read('app/components/PublicExperiencePage.tsx');
  assert.match(page, /<OfficialVideoSelections kind="mix"\/><MediaArchive\/><PhotoGallery\/>/);
});

test('press page exposes fast facts and both approved bios with copy controls', () => {
  const facts = read('app/components/PressFacts.tsx');
  for (const token of ['Name', 'Stage name', 'Based', 'Roles', 'Wild game-night work', 'Services', 'Bookings &amp; press', 'Socials']) assert.ok(facts.includes(token), `fast facts missing ${token}`);
  assert.match(facts, /50-word bio/);
  assert.match(facts, /150-word bio/);
  assert.match(facts, /navigator\.clipboard\.writeText/);
  assert.match(facts, /showCredentialAssets \? 'Official DJ, Minnesota Wild and PWHL Minnesota Frost/);
  const page = read('app/components/PublicExperiencePage.tsx');
  assert.match(page, /<PressFacts showCredentialAssets=/);
});

test('/media keeps redirecting to /music and /contact to /booking', () => {
  assert.match(read('app/media/page.tsx'), /permanentRedirect\('\/music'\)/);
  assert.match(read('app/[...slug]/page.tsx'), /key==='contact'/);
});
