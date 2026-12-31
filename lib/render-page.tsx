import type { Page } from "./editor";
import { notFound } from "next/navigation";
import { renderSpec } from "@json-render/react/server";
import { catalog } from "./catalog";
import { serverComponents } from "./registry";
import { publishedSpec, draftSpec } from "./store";
import { specStore } from "./spec-store";
export async function renderSlug(
  slug: string,
  which: "published" | "draft" = "published",
  store = specStore,
  expected?: number,
) {
  const doc = await store.read(slug);
  if (!doc) notFound();
  const v = which === "draft" ? draftSpec(doc) : publishedSpec(doc);
  if (!v) notFound();
  if (expected !== undefined && v.version !== expected)
    return (
      <p>
        This version has changed.{" "}
        <a href="/dashboard">Return to Eve to review the latest draft.</a>
      </p>
    );
  const page = structuredClone(v.spec) as Page;
  const list = page.elements.list?.props;
  if (slug === "blog" && list) {
    const cards = list.items ?? [];
    for (const post of await store.list()) {
      const published = publishedSpec(post);
      if (!published || !post.route.startsWith("/blog/")) continue;
      const article = Object.values((published.spec as Page).elements).find(
        (e) => e.type === "BlogPostPage",
      )?.props;
      if (!article) continue;
      const existing = cards.find((c) => c.href === post.route);
      if (existing) existing.title = article.headline ?? existing.title;
      else
        cards.unshift({
          title: article.headline ?? post.title,
          href: post.route,
          image: article.mediaSrc,
          imageAlt: article.mediaAlt,
          body: article.body?.slice(0, 140) ?? null,
        });
    }
    list.items = cards;
  }
  return renderSpec(page as never, {
    components: serverComponents as never,
    catalog,
    clientFeatures: "strip",
    onError: () => null,
  });
}
