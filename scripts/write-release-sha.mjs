#!/usr/bin/env node
import { writeFileSync } from "node:fs";
import { resolveReleaseSha } from "../lib/release-sha.mjs";

const sha = resolveReleaseSha();
if (!sha) {
  console.warn("DJYS release SHA unavailable; X-DJYS-Release will be omitted.");
  process.exit(0);
}

writeFileSync(".release-sha", `${sha}\n`);
console.log(`Wrote .release-sha ${sha}`);
