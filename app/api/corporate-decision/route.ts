import { experimental_decide as decide } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { getNeonDb } from "@/db/neon";
import { enforceNeonPublicRateLimit } from "@/lib/neon-public-limit";
import { corporateSegmentSchema, deterministicSegment, normalizeDecisionContext } from "@/lib/corporate-experience";

export const dynamic = "force-dynamic";
const requestSchema=z.object({
  utmSource:z.string().max(80).optional(),
  utmCampaign:z.string().max(120).optional(),
  referrer:z.string().max(500).optional(),
  intent:z.string().max(80).optional(),
}).strict();
const noStore={"cache-control":"private, no-store"};

export async function POST(request:Request) {
  const size=Number(request.headers.get("content-length")||0);
  if(size>1500) return Response.json({error:"Payload too large."},{status:413,headers:noStore});
  const parsed=requestSchema.safeParse(await request.json().catch(()=>null));
  if(!parsed.success) return Response.json({error:"Invalid decision context."},{status:400,headers:noStore});
  const context=normalizeDecisionContext(parsed.data);
  const fixed=deterministicSegment(context);
  // Explicit and unambiguous intent needs no paid model call.
  if(fixed!=="general")return Response.json({segment:fixed,provider:"rules"},{headers:noStore});
  if(!process.env.OPENAI_API_KEY || !process.env.DATABASE_URL || !process.env.RATE_LIMIT_SALT) {
    return Response.json({segment:fixed,provider:"rules-unconfigured"},{headers:noStore});
  }
  // Public AI requests are guarded by a durable rate limit, not process memory.
  try {
    const limit=await enforceNeonPublicRateLimit(getNeonDb(),request,"djys-corporate-decisions",{limit:6,windowMs:3600000});
    if(limit) return limit;
    const {answers}=await decide({
      model:openai.decisionModel("gpt-6-luna"),
      state:context,
      questions:{segment:{
        type:"choice",
        instructions:"Classify the visitor's likely corporate event interest using ONLY the provided acquisition context. If it is vague or insufficient, answer general; never infer personal traits.",
        criteria:{
          general:"Insufficient evidence for another category",
          expo:"Trade shows, conventions, exhibitions, conferences",
          holiday:"Company celebration or team holiday party",
          gala:"Fundraising, nonprofit or formal gala event",
          brand:"Branded activation or product launch",
        },
      }},
      abortSignal:AbortSignal.timeout(2500),
      maxRetries:0,
    });
    const selected=corporateSegmentSchema.safeParse(answers.segment.choice);
    const p=selected.success?answers.segment.probabilities?.[selected.data]:undefined;
    return Response.json({segment:selected.success && (p===undefined || p>=0.6)?selected.data:fixed,provider:"decisions"},{headers:noStore});
  } catch {
    return Response.json({segment:fixed,provider:"rules-fallback"},{headers:noStore});
  }
}
