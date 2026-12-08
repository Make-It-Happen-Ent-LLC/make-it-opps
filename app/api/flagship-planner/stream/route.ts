import { getNeonDb } from '@/db/neon';
import { enforceNeonPublicRateLimit } from '@/lib/neon-public-limit';
import { validatedBlueprint } from '@/lib/flagship-planner';
import { boundedText, completionTextStream } from '@/lib/flagship-stream';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const origin=request.headers.get('origin');
  if (!origin || origin!==new URL(request.url).origin) return new Response(null,{status:403});
  if (process.env.DJYS_FLAGSHIP_AI_ENABLED!=='true' || !process.env.DATABASE_URL) return new Response(null,{status:503});
  const { DJYS_FLAGSHIP_AI_BASE_URL: baseURL, DJYS_FLAGSHIP_AI_API_KEY: apiKey, DJYS_FLAGSHIP_AI_MODEL: model } = process.env;
  if (!baseURL || !apiKey || !model || !baseURL.startsWith('https://')) return new Response(null,{status:503});
  let data:unknown;
  try { data=JSON.parse(await boundedText(request)); }
  catch(error){return new Response(null,{status:error instanceof RangeError?413:400});}
  const plan=validatedBlueprint(data);
  if (!plan) return new Response(null,{status:400});
  try {
    const limited=await enforceNeonPublicRateLimit(getNeonDb(),request,'flagship-planner',{limit:4,windowMs:600_000});
    if (limited) return limited;
    const { event, scale, guests, vibes }=plan;
    const upstream=await fetch(baseURL.replace(/\/+$/,'')+'/chat/completions',{
      method:'POST',redirect:'error',cache:'no-store',
      headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
      signal:AbortSignal.any([request.signal,AbortSignal.timeout(12_000)]),
      body:JSON.stringify({model,stream:true,store:false,max_completion_tokens:280,messages:[
        {role:'system',content:'Suggest a DJ run of show. Four short plain-text phases: Arrival, Program, Peak, Close. No claims about equipment, availability, venue policy, technical specifications, insurance, licensing, links or tracks. This is a discussion draft, not a technical rider.'},
        {role:'user',content:JSON.stringify({event,scale,guests,vibes})}
      ]}),
    });
    if (!upstream.ok || !upstream.body || !upstream.headers.get('Content-Type')?.includes('text/event-stream')) return new Response(null,{status:503});
    return new Response(completionTextStream(upstream.body),{headers:{'Content-Type':'text/plain;charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  } catch { return new Response(null,{status:503}); }
}
