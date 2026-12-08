import { parseEventLine } from '@/lib/flagship-planner';
import { boundedText } from '@/lib/flagship-stream';

export async function POST(request: Request) {
  const noStore = { 'Cache-Control':'no-store' };
  let line:string;
  try { line=await boundedText(request); }
  catch(error){return new Response(null,{status:error instanceof RangeError?413:400,headers:noStore});}
  if (!line.trim() || line.length>280) return Response.json({error:'Use one short sentence about the event.'},{status:400,headers:noStore});
  return Response.json(parseEventLine(line),{headers:noStore});
}
