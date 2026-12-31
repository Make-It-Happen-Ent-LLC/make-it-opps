import { promises as fs } from "node:fs";
import path from "node:path";
import { catalog } from "./catalog.ts";
import { validateSpec } from "@json-render/core";

export type SpecVersion = { version: number; status: "draft" | "published" | "superseded"; spec: unknown; updatedAt: string; note: string };
export type SpecDoc = { slug: string; title: string; route: string; versions: SpecVersion[] };

/** DB-ready interface. Production: DJ YS product DB is authoritative for specs.
 *  Local preview implementation: JSON files under specs/. */
export interface SpecStore {
  list(): Promise<SpecDoc[]>;
  read(slug: string): Promise<SpecDoc | null>;
  saveDraft(slug: string, title: string, route: string, spec: unknown, note: string, expected?: number): Promise<SpecDoc>;
  publish(slug: string, expectedVersion: number): Promise<SpecDoc>;
}

export function assertValidSpec(spec: unknown) {
  const structural = validateSpec(spec as never);
  const typed = catalog.validate(spec as never);
  if (!structural.valid || !typed.success) {
    throw new Error(`Invalid spec: structural=${JSON.stringify(structural.issues)} typed=${typed.success ? "ok" : String(typed.error)}`);
  }
}

const dir = path.join(process.cwd(), "specs");
const fileFor = (slug: string) => {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`bad slug ${slug}`);
  return path.join(dir, `${slug}.json`);
};

export const fileStore: SpecStore = {
  async list() {
    const names = (await fs.readdir(dir)).filter((n) => n.endsWith(".json")).sort();
    return Promise.all(names.map(async (n) => JSON.parse(await fs.readFile(path.join(dir, n), "utf8")) as SpecDoc));
  },
  async read(slug) {
    try { return JSON.parse(await fs.readFile(fileFor(slug), "utf8")) as SpecDoc; } catch { return null; }
  },
  async saveDraft(slug, title, route, spec, note, expected) {
    assertValidSpec(spec);
    const existing = await this.read(slug);
    const doc: SpecDoc = existing ?? { slug, title, route, versions: [] };
    const version = Math.max(0, ...doc.versions.map((v) => v.version)) + 1;
    if (expected !== undefined && version !== expected + 1) throw Error("Page changed. Read it again.");
    doc.versions.push({ version, status: "draft", spec, updatedAt: new Date().toISOString(), note });
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(fileFor(slug), JSON.stringify(doc, null, 2));
    return doc;
  },
  async publish(slug, expectedVersion) {
    const doc = await this.read(slug);
    if (!doc) throw new Error(`unknown spec ${slug}`);
    const draft = [...doc.versions].reverse().find((v) => v.status === "draft" && v.version > (publishedSpec(doc)?.version ?? 0));
    if (!draft) throw new Error(`no draft to publish for ${slug}`);
    if (draft.version !== expectedVersion) throw new Error("Draft changed. Review the new version before publishing.");
    assertValidSpec(draft.spec);
    for (const v of doc.versions) if (v.status === "published") v.status = "superseded";
    draft.status = "published"; draft.updatedAt = new Date().toISOString();
    await fs.writeFile(fileFor(slug), JSON.stringify(doc, null, 2));
    return doc;
  },
};
export const publishedSpec = (doc: SpecDoc) => [...doc.versions].reverse().find((v) => v.status === "published");
export const draftSpec = (doc: SpecDoc) => [...doc.versions].reverse().find((v) => v.status === "draft" && v.version > (publishedSpec(doc)?.version ?? 0)) ?? publishedSpec(doc);
