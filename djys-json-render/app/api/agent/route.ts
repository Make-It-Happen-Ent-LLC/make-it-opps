import { NextResponse } from "next/server";
import { hasGatewayKey, makeAgent, fallbackAgent } from "../../../lib/agent";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const { prompt } = await req.json().catch(() => ({ prompt: "" }));
  if (!prompt || typeof prompt !== "string") return NextResponse.json({ error: "prompt required" }, { status: 400 });
  try {
    if (!hasGatewayKey()) return NextResponse.json(await fallbackAgent(prompt));
    const result = await makeAgent().generate({ prompt });
    return NextResponse.json({ mode: "gateway", text: result.text, steps: result.steps?.length ?? 0 });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
