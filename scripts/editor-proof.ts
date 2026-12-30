import assert from "node:assert/strict";
import { edit, changes, findPhotos } from "../lib/editor.ts";
import { draftSpec, fileStore, type SpecDoc } from "../lib/store.ts";
import { renderSlug } from "../lib/render-page.tsx";
import { renderToStaticMarkup } from "react-dom/server";

const home = (await fileStore.read("home"))!;
const version = draftSpec(home)!.version;
const photo = findPhotos("wedding")[0];
assert(photo);
const updates = changes.parse([
  {
    action: "copy",
    section: "hero",
    field: "headline",
    value: "Test headline",
  },
  { action: "photo", section: "gallery", item: 0, photo, alt: "Test photo" },
  { action: "move", section: "gallery", before: "worlds" },
  { action: "package", title: "Test package", details: "Test details" },
]);
const { page } = edit(home, "home", version, updates);
assert.equal(page.elements.gallery.props.items![0].image, photo);
assert.equal(page.elements.hero.props.headline, "Test headline");
assert.equal(page.elements.packages.props.items![0].href, "/booking");
assert(
  page.elements.root.children!.indexOf("gallery") <
    page.elements.root.children!.indexOf("worlds"),
);
assert.throws(() => edit(home, "home", version - 1, updates));
assert.throws(() =>
  edit(home, "home", version, [
    {
      action: "photo",
      section: "gallery",
      item: 0,
      photo: "https://invalid.example",
      alt: "Example",
    },
  ]),
);
const slug = "blog-proof";
const post = edit(null, slug, 0, [
  { action: "post", title: "Proof headline", body: "Proof text" },
]);
const doc: SpecDoc = {
  slug,
  title: post.title,
  route: post.route,
  versions: [
    { version: 1, status: "draft", spec: post.page, updatedAt: "", note: "" },
  ],
};
const store = {
  ...fileStore,
  async list() {
    return [...(await fileStore.list()), doc];
  },
  async read(s: string) {
    return s === slug ? doc : fileStore.read(s);
  },
};
const html = async (s: string, expected?: number) =>
  renderToStaticMarkup(
    (await renderSlug(
      s,
      expected ? "draft" : "published",
      store,
      expected,
    )) as React.ReactElement,
  );
assert(!(await html("blog")).includes(post.route));
assert((await html(slug, 1)).includes("Proof text"));
assert(!(await html(slug, 2)).includes("Proof text"));
doc.versions[0].status = "published";
assert((await html("blog")).includes(post.route));
doc.versions.push({
  ...doc.versions[0],
  status: "draft",
  version: 2,
  spec: edit(doc, slug, 1, [
    { action: "copy", section: "post", field: "body", value: "Revision" },
  ]).page,
});
assert(!(await html(slug)).includes("Revision"));
assert.deepEqual(
  edit(doc, slug, 2, [{ action: "restore", version: 1 }]).page,
  post.page,
);
console.log("Editor proof passed");
