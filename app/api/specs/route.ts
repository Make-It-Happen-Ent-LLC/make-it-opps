import { NextResponse } from "next/server";
import { publishedSpec, draftSpec } from "../../../lib/store";
import { specStore } from "../../../lib/spec-store";
import { writeGuard } from "../../../lib/write-guard";
export const dynamic = "force-dynamic";
export async function GET() {
  const docs = await specStore.list();
  return NextResponse.json(docs.map((d) => ({ slug: d.slug, title: d.title, route: d.route, published: publishedSpec(d)?.version, draft: draftSpec(d)?.version })));
}
export async function POST(req: Request) {
  const denied = writeGuard(req);
  if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  try {
    if (body.action === "publish") {
      const doc = await specStore.publish(body.slug);
      return NextResponse.json({ slug: doc.slug, published: publishedSpec(doc)?.version });
    }
    if (body.action === "save_draft") {
      const doc = await specStore.saveDraft(body.slug, body.title, body.route, body.spec, body.note ?? "dashboard");
      return NextResponse.json({ slug: doc.slug, draft: draftSpec(doc)?.version });
    }
    return NextResponse.json({ error: "unknown action" }, { status: 400 });
  } catch (e) { return NextResponse.json({ error: String(e) }, { status: 422 }); }
}
