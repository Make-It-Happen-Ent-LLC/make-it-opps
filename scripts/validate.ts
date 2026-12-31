import { catalog, catalogComponentNames, catalogEntries, MEDIA_COMPONENTS } from "../lib/catalog.ts";
import { fileStore } from "../lib/store.ts";
import { validateSpec } from "@json-render/core";
import media from "../lib/media-registry.json" with { type: "json" };
const docs = await fileStore.list();
let versions = 0;
for (const d of docs) for (const v of d.versions) {
  versions++;
  const s = validateSpec(v.spec as never); const t = catalog.validate(v.spec as never);
  if (!s.valid || !t.success) { console.error("FAIL", d.slug, v.version, s.issues, t.success ? "" : String(t.error)); process.exit(1); }
  console.log(`ok ${d.slug} v${v.version} ${v.status}`);
}
// strictness: unknown prop + unknown component must fail
const bad = { root: "x", elements: { x: { type: "CinemaHome", props: { nope: 1 }, children: [] } } };
if (catalog.validate(bad as never).success) { console.error("FAIL strict props"); process.exit(1); }
const bad2 = { root: "x", elements: { x: { type: "ArrowMark", props: { headline: "irrelevant" }, children: [] } } };
if (catalog.validate(bad2 as never).success) { console.error("FAIL per-entry props"); process.exit(1); }
console.log(`catalog entries=${catalogComponentNames.length} (source public=${catalogEntries.length} + media=${MEDIA_COMPONENTS.length}) media=${media.length} specs=${docs.length} versions=${versions} ALL VALID`);
