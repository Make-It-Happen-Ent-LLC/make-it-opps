import React from "react";
import { renderToString } from "react-dom/server";
import { renderSpec } from "@json-render/react/server";
import { catalog } from "../lib/catalog.ts";
import { serverComponents } from "../lib/registry.ts";
import { fileStore, publishedSpec } from "../lib/store.ts";
for (const doc of await fileStore.list()) {
  const html = renderToString(
    renderSpec(publishedSpec(doc)!.spec as never, {
      components: serverComponents as never,
      catalog,
    }) as React.ReactElement,
  );
  const headline = html
    .match(/<h1\b[^>]*>(.*?)<\/h1>/s)?.[1]
    ?.replace(/<[^>]*>/g, "")
    .trim();
  if (!headline)
    throw new Error(`Missing server-rendered heading on ${doc.route}`);
  console.log(
    `${doc.slug} route=${doc.route} htmlBytes=${html.length} h1="${headline}"`,
  );
  if (html.length < 500) {
    console.error("FAIL tiny html", doc.slug);
    process.exit(1);
  }
}
console.log("RENDER PROOF OK");
