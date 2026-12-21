import { getNeonDb } from "@/db/neon";
import { runNeonAutomationChecks } from "@/lib/neon-automations";
import { matchesSecret } from "@/lib/secret-compare";

export const dynamic = "force-dynamic";

async function run(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32 || !matchesSecret(request.headers.get("authorization"), `Bearer ${secret}`)) {
    return Response.json({error:"Unauthorized."},{status:401});
  }
  try {
    const result = await getNeonDb().transaction(tx=>runNeonAutomationChecks(tx,new Date().toISOString()));
    return Response.json({ok:true,...result},{headers:{"cache-control":"no-store"}});
  } catch {
    return Response.json({error:"Operational checks could not complete."},{status:503});
  }
}

export const GET = run; // Vercel Cron sends GET with its bearer secret.
export const POST = run;
