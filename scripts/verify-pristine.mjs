#!/usr/bin/env node
/**
 * Mechanical Red-Green Gate for dj-ys-official.
 * Fails (exit 1) if any legacy Cloudflare Worker, D1, Wrangler, Vinext, or
 * review/djys-integrated branch-lock remnant exists, OR if Cloudflare R2 S3 HTTPS
 * and Neon transaction-pooler invariants were accidentally damaged.
 *
 * DO NOT EDIT OR WEAKEN THIS FILE DURING AGENT RUNS.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

const exists = (rel) => fs.existsSync(path.join(root, rel));
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

function walk(dir, out = []) {
  const full = path.join(root, dir);
  if (!fs.existsSync(full)) return out;
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".eve") continue;
    const rel = path.posix.join(dir, entry.name);
    if (entry.isDirectory()) walk(rel, out);
    else if (/\.(?:ts|tsx|js|mjs|cjs|json|jsonc|sql|sh)$/.test(entry.name)) out.push(rel);
  }
  return out;
}

// 1. Forbidden legacy files & directories
const forbiddenPaths = [
  ".openai",
  ".openai/hosting.json",
  "worker",
  "worker/index.ts",
  "workers",
  "workers/public-media/worker.mjs",
  "examples/d1",
  "vite.config.ts",
  "wrangler.jsonc",
  "drizzle.neon.config.ts",
  "CHATGPT_SITE_PROMPT.md",
  "PACKAGE_MANIFEST.json",
  "docs/GPT_SITES_IMPORT_PRECHECK.md",
  "db/index.ts",
  "db/schema.ts",
  "drizzle/0000_djys_operating_system.sql",
  "drizzle/0001_operating_defaults.sql",
  "drizzle/0002_mcp_security.sql",
  "drizzle/0003_command_retry_uniqueness.sql",
  "lib/access-auth.ts",
  "lib/audit.ts",
  "lib/command-replay.ts",
  "lib/guest-list-registration.ts",
  "lib/proposal-transition.ts",
  "lib/rate-limit.ts",
  "lib/public-media.mjs",
  "lib/mcp",
  "app/api/mcp",
  "scripts/build-verified.sh",
  "scripts/validate-artifact.sh",
  "scripts/sites-env.sh",
  "scripts/sites-preflight.mjs",
  "scripts/cloudflare-node-loader.mjs",
  "scripts/command-retry-preflight.sql",
  "scripts/install-ci.sh",
  "tests/helpers/isolated-worker.mjs",
  "tests/site-contract.test.mjs",
];

for (const rel of forbiddenPaths) {
  if (exists(rel)) errors.push(`Forbidden legacy path still exists: ${rel}`);
}

// 2. package.json & tsconfig.json invariants
if (!exists("package.json")) {
  errors.push("Missing package.json");
} else {
  const pkg = JSON.parse(read("package.json"));
  const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const banned of [
    "@cloudflare/vite-plugin",
    "@cloudflare/workers-types",
    "@vitejs/plugin-react",
    "@vitejs/plugin-rsc",
    "react-server-dom-webpack",
    "vinext",
    "vite",
    "wrangler",
  ]) {
    if (banned in allDeps) errors.push(`Forbidden legacy package still in package.json: ${banned}`);
  }
  for (const bannedScript of ["build:sites", "dev:sites", "start:sites", "preflight", "validate:artifact", "install:ci"]) {
    if (pkg.scripts && bannedScript in pkg.scripts) {
      errors.push(`Forbidden legacy script still in package.json: ${bannedScript}`);
    }
  }
  if (pkg.engines?.node !== ">=24.0.0" && pkg.engines?.node !== ">=26.0.0") {
    errors.push(`package.json engines.node should be >=24.0.0 (found: ${pkg.engines?.node ?? "unset"})`);
  }
}

if (exists("tsconfig.json")) {
  const tsRaw = read("tsconfig.json");
  if (tsRaw.includes("@cloudflare/workers-types") || tsRaw.includes("vite.config.ts")) {
    errors.push("tsconfig.json still references @cloudflare/workers-types or vite.config.ts");
  }
}

if (!exists("drizzle.config.ts")) {
  errors.push("Missing drizzle.config.ts (promote drizzle.neon.config.ts -> drizzle.config.ts)");
} else {
  const drizzleCfg = read("drizzle.config.ts");
  if (!drizzleCfg.includes("postgresql") || !drizzleCfg.includes("neon-schema")) {
    errors.push("drizzle.config.ts must target postgresql and ./db/neon-schema.ts");
  }
}

// 3. Source scan across app/, lib/, db/, agents/, scripts/, tests/
const scannedFiles = [
  ...walk("app"),
  ...walk("lib"),
  ...walk("db"),
  ...walk("agents"),
  ...walk("scripts"),
  ...walk("tests"),
].filter((rel) => rel !== "scripts/verify-pristine.mjs" && rel !== "scripts/plant-harness.sh");

const bannedPatterns = [
  ["Cloudflare Workers runtime import", /cloudflare:workers/],
  ["Drizzle D1 adapter", /drizzle-orm\/d1/],
  ["Drizzle SQLite schema core", /drizzle-orm\/sqlite-core/],
  ["Vinext reference", /\bvinext\b/],
  ["D1 binding accessor", /\bgetD1Binding\b/],
  ["Worker R2 binding accessor", /\bgetFileBucket\b/],
  ["Legacy SQLite schema import", /['"]@\/db\/schema['"]|['"]\.\.?\/db\/schema(?:\.ts)?['"]/],
  ["Legacy D1 db barrel import", /from\s+['"]@\/db['"]/],
  ["Sites header identity", /oai-authenticated-user/],
  ["Legacy ChatGPT Sites auth path", /\/signin-with-chatgpt|\/signout-with-chatgpt/],
  ["Legacy chatgpt.site hostname", /\.chatgpt\.site\b/],
  ["Hardcoded review/djys-integrated branch lock", /review\/djys-integrated/],
  ["Preview-only 404 destination lock", /\broomsPreviewEnabled\b/],
];

for (const rel of scannedFiles) {
  const content = read(rel);
  for (const [label, regex] of bannedPatterns) {
    if (regex.test(content)) {
      errors.push(`${rel} contains forbidden ${label} (${regex})`);
    }
  }
}

// 4. Positive invariants: CinemaHome on /, Neon prepare:false, and Cloudflare R2 S3 HTTPS intact
if (exists("app/page.tsx")) {
  const homePage = read("app/page.tsx");
  if (!homePage.includes("CinemaHome")) {
    errors.push("app/page.tsx must render CinemaHome unconditionally");
  }
  if (homePage.includes("MIHReferenceHome") || homePage.includes("isIntegratedReview")) {
    errors.push("app/page.tsx still gates CinemaHome or falls back to MIHReferenceHome");
  }
}

if (!exists("db/neon.ts") || !read("db/neon.ts").includes("prepare: false")) {
  errors.push("db/neon.ts must exist and preserve prepare: false for Neon transaction pooling");
}

if (!exists("lib/private-storage-config.ts")) {
  errors.push("lib/private-storage-config.ts is missing");
} else {
  const storageCfg = read("lib/private-storage-config.ts");
  if (!storageCfg.includes("r2.cloudflarestorage.com") || !storageCfg.includes("DJYS_STORAGE_PROVIDER")) {
    errors.push("lib/private-storage-config.ts must preserve Cloudflare R2 S3 HTTPS configuration");
  }
}

if (!exists("lib/neon-storage.ts")) {
  errors.push("lib/neon-storage.ts is missing");
} else {
  const neonStorage = read("lib/neon-storage.ts");
  if (!neonStorage.includes("@aws-sdk/client-s3") || !neonStorage.includes("forcePathStyle")) {
    errors.push("lib/neon-storage.ts must preserve @aws-sdk/client-s3 with forcePathStyle: true");
  }
}

if (errors.length > 0) {
  console.error(`verify-pristine FAILED with ${errors.length} issue(s):`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log("verify-pristine PASSED: Zero legacy Worker/D1/Vinext/branch-lock remnants; CinemaHome, Neon, Eve, and Cloudflare R2 S3 HTTPS invariants intact.");
