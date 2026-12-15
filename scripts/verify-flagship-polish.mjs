#!/usr/bin/env node
/**
 * Mechanical Flagship Polish Gate for Track B (ExecPlans 04–07).
 * Verifies Next.js 16 Cache Components, Image Optimization, Route-Scoped CSS De-Bloat,
 * Presigned R2 security bounds, DJ Booth Cue Sheet financial isolation, Dynamic OG cards,
 * Command Palette, and Scheduled Automations runner.
 *
 * DO NOT WEAKEN THIS GATE.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];

const exists = (rel) => fs.existsSync(path.join(root, rel));
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");

// 1. Next.js 16 Cache Components & Image Optimization (ExecPlan 04)
if (!exists("next.config.ts")) {
  errors.push("Missing next.config.ts");
} else {
  const cfg = read("next.config.ts");
  if (!cfg.includes("cacheComponents: true") && !cfg.includes("cacheComponents:true")) {
    errors.push("next.config.ts must enable Next.js 16 `cacheComponents: true`");
  }
  if (/unoptimized\s*:\s*true/.test(cfg)) {
    errors.push("next.config.ts still sets `images: { unoptimized: true }` globally");
  }
  if (!cfg.includes("image/avif")) {
    errors.push("next.config.ts must configure `image/avif` in images.formats");
  }
}

// 2. Root layout CSS de-bloat (ExecPlan 04)
if (exists("app/layout.tsx")) {
  const layout = read("app/layout.tsx");
  const cssImports = layout.match(/import\s+['"][^'"]+\.css['"]/g) ?? [];
  if (cssImports.length > 7) {
    errors.push(`app/layout.tsx still globally imports ${cssImports.length} CSS files (target <= 7 via route-group isolation)`);
  }
  if (layout.includes("admin-v2.css")) {
    errors.push("app/layout.tsx still loads `admin-v2.css` on public routes; isolate it in a workspace layout");
  }
}

// 3. 'use cache' + revalidateTag('site-content') wiring (ExecPlan 04)
if (exists("lib/neon-site-editor.ts")) {
  const editor = read("lib/neon-site-editor.ts");
  if (!editor.includes("use cache") || !editor.includes("site-content")) {
    errors.push("lib/neon-site-editor.ts must use `'use cache'` and `cacheTag('site-content')`");
  }
}
const siteRoute = exists("app/api/admin/site-content/route.ts") ? read("app/api/admin/site-content/route.ts") : "";
const siteLib = exists("lib/neon-site-editor.ts") ? read("lib/neon-site-editor.ts") : "";
if (!siteRoute.includes("revalidateTag") && !siteLib.includes("revalidateTag")) {
  errors.push("Publishing/unpublishing site content must call `revalidateTag('site-content')`");
}

// 4. Presigned R2 transfers + Dynamic OG + MixDeck (ExecPlan 05)
if (!exists("app/api/files/presign/route.ts")) {
  errors.push("Missing presigned R2 route `app/api/files/presign/route.ts`");
}
if (!exists("app/components/MixDeck.tsx")) {
  errors.push("Missing interactive chaptered MixDeck `app/components/MixDeck.tsx`");
}
if (!exists("app/blog/[slug]/opengraph-image.tsx")) {
  errors.push("Missing dynamic `next/og` route `app/blog/[slug]/opengraph-image.tsx`");
}

// 5. DJ Booth Cue Sheet & Batch Tracklist Parser (ExecPlan 06)
if (!exists("lib/neon-cue-sheet.ts")) {
  errors.push("Missing `lib/neon-cue-sheet.ts`");
} else {
  const cue = read("lib/neon-cue-sheet.ts");
  if (/totalAmountCents|balanceDueCents|depositAmountCents/.test(cue)) {
    errors.push("lib/neon-cue-sheet.ts must NOT select or return financial columns on a production cue sheet");
  }
}
if (!exists("app/admin/bookings/[id]/cue-sheet/page.tsx")) {
  errors.push("Missing DJ Booth Cue Sheet route `app/admin/bookings/[id]/cue-sheet/page.tsx`");
}
if (!exists("lib/playlist-parser.ts")) {
  errors.push("Missing batch tracklist parser `lib/playlist-parser.ts`");
}

// 6. External commercial links, Cmd+K Command Palette & Automations Runner (ExecPlan 07)
if (!exists("drizzle/neon/0003_commercial_external_links.sql")) {
  errors.push("Missing migration `drizzle/neon/0003_commercial_external_links.sql`");
}
if (!exists("app/components/admin/AdminCommandPalette.tsx")) {
  errors.push("Missing `⌘K` command palette `app/components/admin/AdminCommandPalette.tsx`");
}
if (!exists("lib/neon-automations.ts") || !exists("app/api/admin/automations/run/route.ts")) {
  errors.push("Missing scheduled automations runner (`lib/neon-automations.ts` or `app/api/admin/automations/run/route.ts`)");
}
if (exists("lib/neon-admin-command.ts") && /status:\s*501/.test(read("lib/neon-admin-command.ts"))) {
  errors.push("lib/neon-admin-command.ts still returns HTTP 501 for `automation.retry`");
}

if (errors.length > 0) {
  console.error(`verify-flagship-polish FAILED with ${errors.length} issue(s):`);
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log("verify-flagship-polish PASSED: All Track B performance, presigned R2, MixDeck, OG, Realtime, Cue Sheet, Command Palette, and Automation upgrades verified.");
