#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const packageMode = process.argv.includes('--package');
const errors = [];
const warnings = [];
const evidence = [];

const relative = (file) => path.relative(root, file).replaceAll(path.sep, '/');
const exists = (file) => fs.existsSync(path.join(root, file));
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const requireFile = (file, minBytes = 1) => {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) {
    errors.push(`Missing required file: ${file}`);
    return;
  }
  const size = fs.statSync(full).size;
  if (size < minBytes) errors.push(`Required file is unexpectedly small: ${file} (${size} bytes)`);
  else evidence.push({ check: 'required-file', file, bytes: size });
};
const walk = (directory, output = []) => {
  const full = path.join(root, directory);
  if (!fs.existsSync(full)) return output;
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    const absolute = path.join(full, entry.name);
    if (entry.isDirectory()) walk(relative(absolute), output);
    else output.push(absolute);
  }
  return output;
};

const requiredFiles = [
  '.openai/hosting.json',
  'AGENTS.md',
  'CHATGPT_SITE_PROMPT.md',
  'DESIGN.md',
  'PACKAGE_MANIFEST.json',
  'README.md',
  '.env.example',
  'package.json',
  'package-lock.json',
  'vite.config.ts',
  'wrangler.jsonc',
  'app/page.tsx',
  'app/globals.css',
  'app/chatgpt-auth.ts',
  'app/components/PerformanceJourney.tsx',
  'app/components/PerformanceField.tsx',
  'app/components/AvailabilityForm.tsx',
  'app/components/admin/AdminCommandCenter.tsx',
  'app/components/portal/ClientPortal.tsx',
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
  'db/schema.ts',
  'drizzle/0000_djys_operating_system.sql',
  'drizzle/0001_operating_defaults.sql',
  'drizzle/0003_command_retry_uniqueness.sql',
  'scripts/command-retry-preflight.sql',
  'docs/ARCHITECTURE.md',
  'docs/FEATURE_MATRIX.md',
  'docs/GPT_SITES_IMPORT_PRECHECK.md',
  'docs/INTEGRATIONS.md',
  'docs/LAUNCH_CHECKLIST.md',
  'docs/MARKETING_AND_CONVERSION.md',
  'docs/OPERATIONS_RUNBOOK.md',
  'docs/SECURITY_AND_PRIVACY.md',
  'docs/VERIFICATION.md',
  '.agents/product-marketing.md',
  '.agents/evidence/design/public-marketing.json',
  '.agents/evidence/design/admin-dashboard.json',
  '.agents/evidence/design/client-portal.json',
  'public/media/dj-ys-live-smile.jpeg',
  'public/media/dj-ys-radio.jpeg',
  'public/media/dj-ys-arena-loop.mp4',
  'public/media/dj-ys-arena-poster.jpg',
  'public/og.png',
  'public/favicon.png',
  'tests/site-contract.test.mjs',
];
requiredFiles.forEach((file) => requireFile(file));

try {
  const hosting = JSON.parse(read('.openai/hosting.json'));
  if (hosting.d1 !== 'DB') errors.push('.openai/hosting.json must declare D1 binding DB');
  if (hosting.r2 !== 'FILES') errors.push('.openai/hosting.json must declare R2 binding FILES');
  if (packageMode && 'project_id' in hosting) errors.push('Import package must not contain a pre-existing Sites project_id');
  evidence.push({ check: 'sites-bindings', d1: hosting.d1, r2: hosting.r2, projectIdPresent: 'project_id' in hosting });
} catch (error) {
  errors.push(`Invalid .openai/hosting.json: ${error instanceof Error ? error.message : String(error)}`);
}

try {
  const pkg = JSON.parse(read('package.json'));
  for (const script of ['dev', 'build', 'typecheck', 'lint', 'test', 'preflight', 'verify']) {
    if (!pkg.scripts?.[script]) errors.push(`package.json missing script: ${script}`);
  }
  for (const dependency of ['next', 'react', 'react-dom', 'three', '@react-three/fiber', 'gsap', 'drizzle-orm', 'zod']) {
    if (!pkg.dependencies?.[dependency]) errors.push(`package.json missing dependency: ${dependency}`);
  }
  if (pkg.engines?.node !== '>=22.13.0') warnings.push('Node engine differs from the tested ChatGPT Sites/Vinext requirement >=22.13.0');
  evidence.push({ check: 'package-contract', name: pkg.name, version: pkg.version });
} catch (error) {
  errors.push(`Invalid package.json: ${error instanceof Error ? error.message : String(error)}`);
}

const migration = exists('drizzle/0000_djys_operating_system.sql') ? read('drizzle/0000_djys_operating_system.sql') : '';
for (const table of [
  'staff_members', 'contacts', 'client_groups', 'leads', 'events', 'bookings', 'proposals',
  'payment_schedules', 'portal_memberships', 'questionnaire_responses', 'timeline_items',
  'music_requests', 'vendors', 'messages', 'documents', 'shows', 'guest_list_entries',
  'credentials', 'automation_runs', 'attribution_touches', 'audit_events', 'rate_limits',
]) {
  if (!new RegExp(`CREATE TABLE(?: IF NOT EXISTS)? ["']?${table}["']?`, 'i').test(migration)) {
    errors.push(`Primary migration missing table: ${table}`);
  }
}

evidence.push({ check: 'database-contract', primaryMigrationSha256: crypto.createHash('sha256').update(migration).digest('hex') });

const home = exists('app/components/PerformanceJourney.tsx') ? read('app/components/PerformanceJourney.tsx') : '';
for (const marker of [
  'AvailabilityForm', 'Check your date', 'ys5-credential', 'ys5-process', 'showCredentialAssets',
  '/media/dj-ys-wild-on-ice.webp', 'Minnesota Wild arena', 'JORDAN TOWNSEND / DJ YS',
]) {
  if (!home.includes(marker)) errors.push(`Homepage implementation missing marker: ${marker}`);
}

const admin = exists('app/components/admin/AdminCommandCenter.tsx') ? read('app/components/admin/AdminCommandCenter.tsx') : '';
for (const marker of ['Overview', 'Calendar', 'Leads & CRM', 'Reports', 'Team', 'Bookings', 'Proposals', 'Client portal', 'Live & guest list', 'Claims & content', 'Automations', 'Settings']) {
  if (!admin.includes(marker)) errors.push(`Admin command center missing: ${marker}`);
}

const portal = exists('app/components/portal/ClientPortal.tsx') ? read('app/components/portal/ClientPortal.tsx') : '';
for (const marker of ['Questionnaire', 'Timeline', 'Music', 'Vendors', 'Payment status', 'Documents', 'Messages']) {
  if (!portal.toLowerCase().includes(marker.toLowerCase())) errors.push(`Client portal missing: ${marker}`);
}

const publicSource = [...walk('app'), ...walk('lib'), ...walk('public')]
  .filter((file) => /\.(?:ts|tsx|js|mjs|css|json|jsonc|md|svg|html)$/i.test(file))
  .map((file) => `${relative(file)}\n${fs.readFileSync(file, 'utf8')}`)
  .join('\n');

for (const [label, pattern] of [
  ['stale GETTUPP public branding', /gettupp\.com|GETTUPP Cinematic Homepage/i],
  ['hard-coded local path', /\/mnt\/data\/|C:\\Users\\/i],
  ['embedded secret', /sk_live_[A-Za-z0-9]|sk-proj-[A-Za-z0-9]|AIza[0-9A-Za-z_-]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|whsec_[A-Za-z0-9]{12,}/],
  ['embedded card checkout', /stripe\.checkout\.sessions\.create|collect card data/i],
]) {
  if (pattern.test(publicSource)) errors.push(`Source scan found ${label}`);
}

const prompt = exists('CHATGPT_SITE_PROMPT.md') ? read('CHATGPT_SITE_PROMPT.md') : '';
for (const marker of ['Keep the Site private', 'D1 binding named `DB`', 'R2 binding named `FILES`', 'tests, typecheck, lint, preflight, and build pass']) {
  if (!prompt.includes(marker)) errors.push(`CHATGPT_SITE_PROMPT.md missing instruction: ${marker}`);
}

if (packageMode) {
  for (const blocked of ['node_modules', '.next', 'dist', '.wrangler', 'coverage']) {
    if (exists(blocked)) errors.push(`Package mode forbids generated directory: ${blocked}`);
  }
  for (const blockedFile of ['tsconfig.tsbuildinfo', '.env', '.env.local', 'npm-debug.log', 'yarn-error.log']) {
    if (exists(blockedFile)) errors.push(`Package mode forbids generated or secret file: ${blockedFile}`);
  }
}

const result = {
  ok: errors.length === 0,
  mode: packageMode ? 'package' : 'source',
  checks: evidence.length,
  errors,
  warnings,
};
console.log(JSON.stringify(result, null, 2));
if (errors.length) process.exit(1);
