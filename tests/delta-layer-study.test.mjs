import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import test from "node:test";
import { deltaSpec, deltaCopy } from "../app/components/destinations/corporate/delta/delta-spec.ts";
const get = (name) => readFile(new URL("../app/components/destinations/corporate/delta/" + name, import.meta.url), "utf8");
test("approved Delta layer geometry and independent scrub endpoints", () => {
 const { plate, jordan, shader, eyebrow, title, actions } = deltaSpec;
 assert.deepEqual([plate.x,plate.y,plate.width,plate.height,plate.z], [0,0,100,100,10]);
 assert.deepEqual([jordan.x,jordan.y,jordan.width,jordan.height,jordan.z], [56,12,22,85,20]);
 assert.deepEqual([plate.from.y,plate.to.y,plate.from.scale,plate.to.scale,plate.scrub], [0,28,1,1.06,1.4]);
 assert.deepEqual([jordan.from.y,jordan.to.y,jordan.from.scale,jordan.to.scale,jordan.scrub,jordan.from.opacity,jordan.to.opacity], [24,-56,.98,1.04,1.1,1,1]);
 assert.deepEqual([shader.z,shader.visibleBandPx[0],shader.visibleBandPx[1]], [5,12,10]);
 assert.deepEqual([eyebrow.stagger,title.lineStagger,title.wordStagger,actions.stagger],[.02,.05,.05,.04]);
});
test("protected isolated route, stable fallback, live DOM controls and cleanup", async () => {
 const page = await readFile(new URL("../app/preview/rooms/corporate/delta/page.tsx", import.meta.url), "utf8"), app = await get("delta-layers.tsx"), css = await get("delta.module.css"), gl = await get("delta-matte.tsx");
 assert.ok(page.includes("/corporate-events#delta"));
 for (const contract of ["data-delta-plate","data-delta-subject","<Badge ","<Button asChild>","mm.revert()","ctx.revert()"]) assert.ok(app.includes(contract));
 assert.ok(css.includes(".matte{position:absolute;z-index:5;inset:auto 0 -12px;height:12px;overflow:hidden;isolation:isolate;contain:paint"));
 assert.ok(css.includes("prefers-reduced-motion:reduce"));
 assert.ok(gl.includes("simplexCorner") && gl.includes("webglcontextlost"));
 assert.equal(deltaCopy.booking, "/booking?event=corporate");
});
