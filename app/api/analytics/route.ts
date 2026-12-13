import { z } from 'zod';
import { getD1Binding } from '@/db';
import { enforcePublicRateLimit } from '@/lib/rate-limit';
import { enforceNeonPublicRateLimit } from '@/lib/neon-public-limit';
import { getNeonDb } from '@/db/neon';
import { auditEvents } from '@/db/neon-schema';
const schema=z.object({name:z.enum(['page_view','booking_started','booking_completed','cta_clicked','media_played']),path:z.string().regex(/^\/[a-zA-Z0-9/_-]*$/).max(200),room:z.enum(['arena','wedding','corporate','live','private','']).optional()});
export async function POST(request:Request){
  const data=schema.safeParse(await request.json().catch(()=>null));if(!data.success)return Response.json({error:'Invalid event'},{status:400});
  try{
    if (process.env.DATABASE_URL) {
      const db = getNeonDb();
      const limited = await enforceNeonPublicRateLimit(db,request,'analytics',{limit:100,windowMs:600000});
      if (limited) return limited;
      await db.insert(auditEvents).values({
        actorEmail: 'anonymous', action: data.data.name, entityType: 'conversion',
        entityId: data.data.path, dataJson: JSON.stringify({room:data.data.room||null}),
      });
      return Response.json({ok:true},{status:201});
    }
    const limit=await enforcePublicRateLimit(request,'analytics',{limit:100,windowMs:600000});if(limit)return limit;
    await getD1Binding().prepare("INSERT INTO audit_events(actor_email,action,entity_type,entity_id,data_json,created_at) VALUES('anonymous',?, 'conversion', ?, ?, CURRENT_TIMESTAMP)").bind(data.data.name,data.data.path,JSON.stringify({room:data.data.room||null})).run();
    return Response.json({ok:true},{status:201});
  }catch{return Response.json({error:'Event not recorded'},{status:503});}
}
