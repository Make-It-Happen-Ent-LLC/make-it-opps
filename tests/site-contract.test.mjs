import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { proposalResponseMessage, requestContractHandoff } from '../lib/proposal-response.ts';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const exists = (file) => fs.existsSync(path.join(root, file));

function allSourceText() {
  const roots = ['app', 'lib', 'db', 'docs'];
  const files = [];
  const walk = (directory) => {
    if (!fs.existsSync(directory)) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(?:ts|tsx|js|mjs|md|json|jsonc|css|sql)$/.test(entry.name)) files.push(full);
    }
  };
  roots.forEach((directory) => walk(path.join(root, directory)));
  return files.map((file) => fs.readFileSync(file, 'utf8')).join('\n');
}

test('ChatGPT Sites bindings and database migration define the operating system [sanity]', () => {
  const hosting = JSON.parse(read('.openai/hosting.json'));
  assert.equal(hosting.d1, 'DB');
  assert.equal(hosting.r2, 'FILES');
  const migration = read('drizzle/0000_djys_operating_system.sql');
  for (const table of ['staff_members', 'leads', 'events', 'bookings', 'proposals', 'payment_schedules', 'portal_memberships', 'questionnaire_responses', 'timeline_items', 'music_requests', 'vendors', 'messages', 'documents', 'shows', 'guest_list_entries', 'credentials', 'automation_runs', 'audit_events', 'rate_limits']) {
    assert.match(migration, new RegExp(`CREATE TABLE(?: IF NOT EXISTS)? [\"']?${table}[\"']?`, 'i'), `missing ${table}`);
  }
});

test('public inquiry, admin, calendar, portal, guest-list, files, proposal, and webhook routes exist', () => {
  for (const route of [
    'app/api/inquiries/route.ts',
    'app/api/admin/snapshot/route.ts',
    'app/api/admin/command/route.ts',
    'app/api/admin/export/route.ts',
    'app/api/admin/health/route.ts',
    'app/api/calendar/ics/route.ts',
    'app/api/portal/snapshot/route.ts',
    'app/api/portal/command/route.ts',
    'app/api/guest-list/route.ts',
    'app/api/files/upload/route.ts',
    'app/api/files/download/route.ts',
    'app/api/proposals/respond/route.ts',
    'app/api/webhooks/contracts/route.ts',
    'app/api/webhooks/stripe/route.ts',
  ]) assert.ok(exists(route), `missing ${route}`);
});

test('admin command center exposes calendar, CRM, reports, team, bookings, portal, live, rights, automations, and settings', () => {
  const ui = read('app/components/admin/AdminCommandCenter.tsx');
  for (const label of ['Overview', 'Calendar', 'Leads & CRM', 'Reports', 'Team', 'Bookings', 'Client portal', 'Live & guest list', 'Claims & content', 'Automations', 'Settings']) {
    assert.match(ui, new RegExp(label.replace(/[&]/g, '\\&'), 'i'), `missing ${label}`);
  }
});

test('client portal includes questionnaire, timeline, music, vendors, documents, messages, and payment status', () => {
  const portal = read('app/components/portal/ClientPortal.tsx');
  for (const capability of ['Questionnaire', 'Timeline', 'Music', 'Vendors', 'Documents', 'Messages', 'Payment status']) {
    assert.match(portal, new RegExp(capability, 'i'), `missing ${capability}`);
  }
});

test('site does not initiate card transactions inside ChatGPT Sites', () => {
  assert.equal(exists('app/api/payments/checkout/route.ts'), false);
  const source = allSourceText();
  assert.doesNotMatch(source, /stripe\.checkout\.sessions\.create/i);
  assert.doesNotMatch(source, /collect card data/i);
  assert.match(source, /reconciliation-only|reconcile external|external payment/i);
});

test('package has DJ YS metadata, dynamic sitemap and robots, and no stale GETTUPP public files', () => {
  assert.ok(exists('app/sitemap.ts'));
  assert.ok(exists('app/robots.ts'));
  assert.equal(exists('public/sitemap.xml'), false);
  assert.equal(exists('public/robots.txt'), false);
  const source = allSourceText();
  assert.doesNotMatch(source, /gettupp\.com/i);
  assert.doesNotMatch(source, /GETTUPP Cinematic Homepage/i);
  assert.match(source, /PWHL Frost/);
});

test('public conversion system includes authentic media, segment routes, guided booking, and a curated public archive', () => {
  for (const asset of [
    'public/media/dj-ys-portrait.jpeg',
    'public/media/dj-ys-live-smile.jpeg',
    'public/media/dj-ys-radio.jpeg',
    'public/media/dj-ys-arena-loop.mp4',
    'public/media/ys-monogram-gold.webp',
    'public/media/ys-monogram-black.webp',
    'public/media/make-it-happen-gold.webp',
    'public/media/make-it-happen-chrome.webp',
  ]) assert.ok(exists(asset), `missing ${asset}`);
  const journey = read('app/components/PerformanceJourney.tsx');
  assert.match(journey, /From first message to last track/i);
  assert.match(journey, /Check your date/i);
  assert.match(journey, /Real rooms\. Real energy/i);
  assert.match(journey, /Field notes \/ from the source/i);
  assert.match(journey, /instagram\.com\/dj_ys\/reel\/CRrRRzFBZAd/i);
  assert.match(journey, /sportplaylists\.com\/stadium-dj-of-the-week-71/i);
  assert.match(journey, /makeithappenentllc\.com/i);
  assert.match(journey, /micdropentertainment\.com\/talent-content\/dj-ys/i);
  assert.match(journey, /Official DJ YS social channels/i);
  assert.match(journey, /business profile connects weddings and private events with corporate rooms, clubs, and Minnesota sports/i);
  assert.match(journey, /Photography shown here comes from the supplied DJ YS media archive/i);
  assert.doesNotMatch(journey, /OperationsPreview/);
  const form = read('app/components/AvailabilityForm.tsx');
  assert.match(form, /booking-progress/);
  assert.match(form, /event-choice-grid/);
  assert.match(form, /\/api\/inquiries/);
  const archive = read('app/components/MediaArchive.tsx');
  const assignedMotion = read('app/components/NomaJourney.tsx') + read('app/components/PublicExperiencePage.tsx');
  for (const reel of ['reel-01.mp4', 'reel-07.mp4', 'reel-14.mp4', 'reel-17.mp4']) { assert.ok(assignedMotion.includes(reel)); assert.ok(!archive.includes(reel), `reserved motion must not repeat in archive: ${reel}`); }
  assert.doesNotMatch(archive, /reel-02\.mp4/);
  assert.match(archive, /Curated from the supplied DJ YS source archive/i);
  const assetLibrary = read('app/components/admin/AdminCommandCenter.tsx');
  assert.match(assetLibrary, /fetch\('\/api\/admin\/assets'/);
  assert.match(assetLibrary, /Only photographs currently stored in R2 appear here/);
  assert.doesNotMatch(assetLibrary, /99<\/strong><span>managed files|length: 55|length: 20/i);
  const pages = read('lib/djys-pages.ts');
  assert.match(pages, /PRESS \+ BOOKING/);
});

test('public navigation does not expose client or admin login before an invitation', () => {
  const header = read('app/components/SiteHeader.tsx');
  const footer = read('app/components/SiteFooter.tsx');
  assert.doesNotMatch(header, /CLIENT LOGIN|Client login|href=["']\/portal/i);
  assert.doesNotMatch(footer, /CLIENT LOGIN|Client login|href=["']\/(?:portal|admin)/i);
  assert.match(read('app/components/AvailabilityForm.tsx'), /Client-portal access is only issued later, after a booking is accepted/i);
});

test('public inquiries persist the CRM record graph atomically and do not queue an unimplemented automation', () => {
  const inquiry = read('app/api/inquiries/route.ts');
  assert.match(inquiry, /binding\.batch\(\[/);
  assert.match(inquiry, /INSERT INTO contacts/i);
  assert.match(inquiry, /INSERT INTO client_groups/i);
  assert.match(inquiry, /INSERT INTO leads/i);
  assert.match(inquiry, /INSERT INTO attribution_touches/i);
  assert.match(inquiry, /INSERT INTO tasks/i);
  assert.match(inquiry, /INSERT INTO audit_events/i);
  assert.match(inquiry, /COALESCE\(excluded\.phone, contacts\.phone\)/i);
  assert.doesNotMatch(inquiry, /automationRuns|inquiry\.receipt_and_alert/);
});

test('proposal responses persist core state atomically and report contract handoff truthfully', async () => {
  const route = read('app/api/proposals/respond/route.ts');
  assert.doesNotMatch(route, /automationRuns|proposal\.accepted_contract_handoff|proposal\.declined_followup/);
  assert.doesNotMatch(route, /team has been notified|\.catch\(\(\) => undefined\)/i);
  assert.match(route, /await transitionProposal/);
  const transition = read('lib/proposal-transition.ts');
  assert.match(transition, /binding\.batch\(statements\)/);
  assert.match(transition, /INSERT INTO audit_events/);
  assert.match(transition, /AND status IN/);
  assert.match(transition, /WHERE changes\(\) = 1/);
  assert.match(route, /proposal\.contract_handoff_failed/);

  const notConfigured = await requestContractHandoff({
    proposalId: 601,
    leadId: 102,
    totalAmountCents: 980_000,
  });
  assert.deepEqual(notConfigured, { status: 'not_configured' });

  let deliveredPayload;
  const delivered = await requestContractHandoff({
    url: 'https://contracts.example.test/handoff',
    secret: 'test-secret',
    proposalId: 601,
    leadId: 102,
    totalAmountCents: 980_000,
  }, async (_url, init) => {
    deliveredPayload = JSON.parse(String(init.body));
    return { ok: true, status: 202 };
  });
  assert.deepEqual(delivered, { status: 'delivered', httpStatus: 202 });
  assert.deepEqual(deliveredPayload, {
    action: 'create_contract',
    proposalId: 601,
    leadId: 102,
    totalAmountCents: 980_000,
  });

  const rejected = await requestContractHandoff({
    url: 'https://contracts.example.test/handoff',
    proposalId: 601,
    leadId: 102,
    totalAmountCents: 980_000,
  }, async () => ({ ok: false, status: 503 }));
  assert.deepEqual(rejected, { status: 'failed', httpStatus: 503 });

  const unavailable = await requestContractHandoff({
    url: 'https://contracts.example.test/handoff',
    proposalId: 601,
    leadId: 102,
    totalAmountCents: 980_000,
  }, async () => { throw new Error('network unavailable'); });
  assert.deepEqual(unavailable, { status: 'failed' });

  assert.match(proposalResponseMessage('accepted', 'delivered'), /has been requested/i);
  assert.match(proposalResponseMessage('accepted', 'failed'), /manual follow-up/i);
  assert.match(proposalResponseMessage('accepted', 'not_configured'), /will review/i);
  assert.equal(proposalResponseMessage('declined', 'not_applicable'), 'Proposal declined and recorded. No further action is required.');
});

test('booking exports use the caller role projection before CSV serialization', () => {
  const route = read('app/api/admin/export/route.ts');
  assert.match(route, /projectAdminSnapshot\(await getAdminSnapshot\(\), auth\.role\)/);
  assert.match(route, /case 'bookings': rows = snapshot\.bookings/);
});

test('admin operations UI reports only implemented integration and provider-job states', () => {
  const admin = read('app/components/admin/AdminCommandCenter.tsx');
  assert.match(admin, /Provider job ledger/);
  assert.match(admin, /No background executor is enabled/);
  assert.match(admin, /Retry connection/);
  assert.doesNotMatch(admin, /<option value="(?:healthy|warning|error)">/);
  assert.match(admin, /MCP v2 access/);
  assert.match(admin, /Create 90-day token/);
});

test('MCP is routed by the deployed worker and owner identity is bootstrapped into D1', () => {
  const worker = read('worker/index.ts');
  const auth = read('lib/admin-auth.ts');
  assert.match(worker, /url\.pathname === ['"]\/api\/mcp['"]/);
  assert.match(worker, /handleMcpRequest/);
  assert.match(auth, /db\.insert\(staffMembers\)/);
  assert.match(auth, /\.onConflictDoUpdate\(/);
});

test('rights-review media is not anonymously deployed and private previews are admin-gated R2 objects', () => {
  const publicArchive = fs.readdirSync(path.join(root, 'public/media/archive')).sort();
  for (const expected of [
    'poster-01.webp', 'poster-07.webp', 'poster-14.webp', 'poster-17.webp',
    'reel-01.mp4', 'reel-07.mp4', 'reel-14.mp4', 'reel-17.mp4',
    'ys-booth-closeup.webp', 'ys-live-stage.webp', 'ys-private-event.webp',
  ]) assert.ok(publicArchive.includes(expected), `missing curated public asset ${expected}`);
  const privateArchivePath = path.join(root, 'private-assets/archive');
  if (fs.existsSync(privateArchivePath)) {
    const privateArchive = fs.readdirSync(privateArchivePath).sort();
    assert.equal(privateArchive.length, 87);
  }
  const privateRoute = read('app/api/admin/assets/[name]/route.ts');
  const uploadRoute = read('app/api/admin/assets/route.ts');
  const library = read('app/components/admin/AdminCommandCenter.tsx');
  assert.match(privateRoute, /requireAdminApi/);
  assert.match(privateRoute, /snapshot\.content/);
  assert.match(privateRoute, /private, no-store/);
  assert.match(uploadRoute, /staff\.manage/);
  assert.match(uploadRoute, /rightsStatus: 'internal_review'/);
  assert.match(library, /privateAssetUrl\(asset\.name\)/);
  assert.match(library, /fetch\('\/api\/admin\/assets'/);
  assert.match(library, /Private R2 review/);
  assert.match(read('scripts/seed-private-assets.mjs'), /Expected 87 private assets/);
  assert.match(read('package.json'), /seed:private-assets/);
});

test('homepage uses supplied identity and arena proof assets with credential gating', () => {
  for (const asset of [
    'public/media/dj-ys-wild-on-ice.jpeg',
    'public/media/dj-ys-portrait.jpeg',
    'public/media/ys-monogram-gold.webp',
  ]) {
    assert.ok(exists(asset), `missing ${asset}`);
    assert.ok(fs.statSync(path.join(root, asset)).size > 100, `${asset} is unexpectedly small`);
  }
  const page = read('app/page.tsx');
  const journey = read('app/components/PerformanceJourney.tsx');
  assert.match(page, /SHOW_CREDENTIAL_ASSETS/);
  assert.match(page, /showCredentialAssets=\{/);
  assert.match(journey, /ys5-credential/);
  assert.match(journey, /ys5-process/);
  assert.match(journey, /showCredentialAssets/);
  assert.match(journey, /\/media\/dj-ys-wild-on-ice\.jpeg/);
  assert.match(journey, /Minnesota Wild arena/);
  assert.match(journey, /ARENA TESTED\./);
  assert.match(journey, /rh-actions[\s\S]*rh-wedding-door[\s\S]*<\/div>[\s\S]*rh-hero-foot/);
  assert.doesNotMatch(journey, /PhotoJournal/);
  const restoredStyles = read('app/restored.css');
  assert.match(restoredStyles, /\.rh-wedding-door\{position:relative;left:auto;right:auto;bottom:auto/);
  assert.match(restoredStyles, /\.rh-wedding-feature\{display:grid/);
  const routeExperience = read('app/components/PublicExperiencePage.tsx');
  assert.match(routeExperience, /music:\s*\{[\s\S]*?studio-mic-hero\.webp/);
  assert.match(routeExperience, /music:\s*\{[\s\S]*?nightclub-decks-crowd-1280\.webp/);
  assert.match(routeExperience, /music:\s*\{[\s\S]*?live-microphone-1280\.webp/);
  assert.match(routeExperience, /about:\s*\{[\s\S]*?studio-mic-hero\.webp/);
  assert.match(routeExperience, /about:\s*\{[\s\S]*?first-avenue-clean\.webp/);
  assert.match(routeExperience, /about:\s*\{[\s\S]*?live-palace-opening-set\.mp4/);
  for (const asset of [
    'public/media/studio-mic-hero.webp',
    'public/media/studio-mic-proof.webp',
    'public/media/ys-mark-rosegold.webp',
    'public/media/redesign/nightclub-decks-crowd-1280.webp',
    'public/media/redesign/live-microphone-1280.webp',
    'public/media/field-notes/first-avenue-clean.webp',
    'public/media/selected/live-palace-opening-set.mp4',
  ]) {
    assert.ok(exists(asset), `missing ${asset}`);
    assert.ok(fs.statSync(path.join(root, asset)).size > 100, `${asset} is unexpectedly small`);
  }
});

test('marketing, design, import, and Sites preflight contracts ship with the package', () => {
  for (const file of [
    'AGENTS.md',
    'DESIGN.md',
    'PACKAGE_MANIFEST.json',
    '.agents/product-marketing.md',
    '.agents/evidence/design/public-marketing.json',
    '.agents/evidence/design/admin-dashboard.json',
    '.agents/evidence/design/client-portal.json',
    'docs/MARKETING_AND_CONVERSION.md',
    'docs/GPT_SITES_IMPORT_PRECHECK.md',
    'scripts/sites-preflight.mjs',
  ]) assert.ok(exists(file), `missing ${file}`);

  const manifest = JSON.parse(read('PACKAGE_MANIFEST.json'));
  assert.equal(manifest.runtime.bindings.d1, 'DB');
  assert.equal(manifest.runtime.bindings.r2, 'FILES');
  assert.equal(manifest.package.publicLaunchApproved, false);
  assert.match(read('DESIGN.md'), /Admin dashboard/);
  assert.match(read('.agents/product-marketing.md'), /Competitive white space/);
});
