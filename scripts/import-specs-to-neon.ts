// One-time import: local specs/*.json -> Neon render.specs/spec_versions.
// Run: node --env-file=.env.local scripts/import-specs-to-neon.ts
// Idempotent: skips a spec whose published version already matches the file.
import { fileStore, publishedSpec } from "../lib/store.ts";
import { specStore, specStoreBackend } from "../lib/spec-store.ts";

if (specStoreBackend !== "neon") {
  console.error("DATABASE_AUTHENTICATED_URL not set; refusing to import into file store");
  process.exit(2);
}
for (const doc of await fileStore.list()) {
  const filePublished = publishedSpec(doc);
  const existing = await specStore.read(doc.slug);
  const existingPublished = existing ? publishedSpec(existing) : undefined;
  const canon = (v: unknown): string => JSON.stringify(v, (_k, x) =>
  x && typeof x === "object" && !Array.isArray(x)
    ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b)))
    : x);
  if (existingPublished && canon(existingPublished.spec) === canon(filePublished?.spec)) {
    console.log(doc.slug, "already published v" + existingPublished.version, "(skip)");
    continue;
  }
  const saved = await specStore.saveDraft(doc.slug, doc.title, doc.route, filePublished!.spec, "import from local specs/ (Lane A)");
  const after = await specStore.publish(doc.slug, saved.versions.at(-1)!.version);
  console.log(doc.slug, "published v" + publishedSpec(after)?.version);
}
console.log("neon specs:", (await specStore.list()).map((d) => `${d.slug}@v${publishedSpec(d)?.version}`).join(" "));
process.exit(0);
