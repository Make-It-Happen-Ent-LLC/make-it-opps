import { notFound } from "next/navigation";
import { renderSpec } from "@json-render/react/server";
import { catalog } from "./catalog";
import { serverComponents } from "./registry";
import { publishedSpec, draftSpec } from "./store";
import { specStore } from "./spec-store";
export async function renderSlug(slug: string, which: "published" | "draft" = "published", store = specStore) {
  const doc = await store.read(slug);
  if (!doc) notFound();
  const v = (which === "draft" ? draftSpec(doc) : publishedSpec(doc));
  if (!v) notFound();
  return renderSpec(v.spec as never, { components: serverComponents as never, catalog, clientFeatures: "strip", onError: () => null });
}
