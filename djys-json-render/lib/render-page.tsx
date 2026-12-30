import { renderSpec } from "@json-render/react/server";
import { catalog } from "./catalog";
import { serverComponents } from "./registry";
import { publishedSpec, draftSpec } from "./store";
import { specStore } from "./spec-store";
export async function renderSlug(slug: string, which: "published" | "draft" = "published") {
  const doc = await specStore.read(slug);
  if (!doc) return <main className="section"><h1>Spec not found: {slug}</h1></main>;
  const v = (which === "draft" ? draftSpec(doc) : publishedSpec(doc)) ?? draftSpec(doc);
  return renderSpec(v!.spec as never, { components: serverComponents as never, catalog, clientFeatures: "strip", onError: () => null });
}
