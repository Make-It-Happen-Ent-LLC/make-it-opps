import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = p => readFileSync(new URL(p, import.meta.url), "utf8");

test("customer Eve launcher is embedded on public homepage and service pages", () => {
 const home=read("../app/page.tsx"), publicRoute=read("../app/[...slug]/page.tsx");
 for(const page of [home,publicRoute]){
  assert.match(page,/EveLauncher/);
  assert.match(page,/channel="customer"/);
  assert.match(page,/DJYS_EVE_ENABLED/);
 }
});
test("back-office Eve launcher is inside the authenticated Admin route",()=>{
 const admin=read("../app/admin/page.tsx");
 assert.match(admin,/requireAdminPage/);
 assert.match(admin,/EveLauncher/);
 assert.match(admin,/channel="operations"/);
 assert.match(admin,/DJYS_EVE_ENABLED/);
});
test("embedded Eve never fakes chat when runtime is disabled", () => {
 const launch=read("../app/components/eve/EveLauncherImpl.tsx");
 assert.match(launch,/enabled\s*\?/);
 assert.match(launch,/EveChatPanel/);
 assert.match(launch,/Booking inquiry/);
 assert.match(launch,/not yet available/);
 assert.match(launch,/<Dialog open=\{open\} onOpenChange=\{setOpen\} modal="trap-focus">/);
 assert.match(launch,/<DialogTrigger/);
 assert.match(launch,/<DialogContent/);
 assert.match(launch,/<DialogClose/);
 assert.match(launch,/aria-label/);
 assert.doesNotMatch(launch,/fetch\(['"]\/api\/inquiries/);
});
