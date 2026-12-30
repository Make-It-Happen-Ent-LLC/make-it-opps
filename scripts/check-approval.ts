import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import seed from "../specs/home.json" with { type: "json" };

const root = process.cwd();
const sandbox = await mkdtemp(join(tmpdir(), "djys-test-"));
try {
  process.chdir(sandbox);
  const { fileStore, publishedSpec } = await import("../lib/store.ts");
  const save = (title: string) => fileStore.saveDraft("page", title, "/" + title, seed.versions[0].spec, title);
  assert.equal(publishedSpec(await save("first")), undefined);
  await fileStore.publish("page", 1);
  await save("second");
  const third = await save("third");
  assert.equal(third.route, "/first");
  assert.equal(third.title, "first");
  await assert.rejects(fileStore.publish("page", 2), /Draft changed/);
  assert.equal(publishedSpec((await fileStore.read("page"))!)?.version, 1);
  assert.equal(publishedSpec(await fileStore.publish("page", 3))?.version, 3);
  console.log("Stale approval rejected and published metadata preserved");
} finally {
  process.chdir(root);
  await rm(sandbox, { recursive: true, force: true });
}
