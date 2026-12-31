// Boundary guard: DJ YS product runtime is standalone. Factory state lives
// only in the factory backend (harness-v2); factory controls this backend
// only through typed broker/Port governed transitions, never by writing
// factory tables/data/env into the DJ YS backend. Fail closed on residue.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const bad = [];
for (const k of Object.keys(process.env))
  if (/^FACTORY_/.test(k)) bad.push(`env ${k} must not exist in DJ YS runtime`);
const url = process.env.DATABASE_AUTHENTICATED_URL || "";
if (/harness-v2|mute-bread/.test(url)) bad.push("DATABASE_AUTHENTICATED_URL points at factory backend");
const skip = new Set(["node_modules", ".next", ".git", "check-no-factory.mjs", "BACKEND-BOUNDARY.md"]);
const walk = (d) => { for (const e of readdirSync(d)) { if (skip.has(e)) continue;
  const p = join(d, e); if (statSync(p).isDirectory()) walk(p);
  else if (/\.(ts|tsx|mjs|js|json|yml|yaml)$/.test(e) && /factory_|FACTORY_DATABASE_URL|factory-claim/.test(readFileSync(p, "utf8"))) bad.push(p); } };
for (const d of ["app", "lib", "agent", "scripts", ".github"]) try { walk(d); } catch {}
if (bad.length) { console.error("factory residue in DJ YS:\n" + bad.join("\n")); process.exit(1); }
console.log("no-factory guard: clean");
