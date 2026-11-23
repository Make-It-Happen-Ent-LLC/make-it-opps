import { z } from "zod";
import { eq } from "drizzle-orm";
import { getNeonDb } from "@/db/neon";
import { contentPages, auditEvents } from "@/db/neon-schema";
import { requireAdminApi } from "@/lib/admin-auth";
import { corporateContentSchema, defaultCorporateContent } from "@/lib/corporate-experience";
import { corporateContentSlug } from "@/lib/corporate-page-store";

export const dynamic = "force-dynamic";
const canEdit = (role: string) => ["owner","manager","content"].includes(role);
const updateSchema = z.object({
  content: corporateContentSchema,
  status: z.enum(["draft","published"]),
}).strict();

export async function GET() {
  const user=await requireAdminApi();
  if (user instanceof Response) return user;
  if (!canEdit(user.role)) return Response.json({error:"Content editor access required."},{status:403});
  if (!process.env.DATABASE_URL) return Response.json({error:"Neon DATABASE_URL is not configured for this deployment."},{status:503});
  try {
    const [page]=await getNeonDb().select().from(contentPages).where(eq(contentPages.slug,corporateContentSlug)).limit(1);
    let content=defaultCorporateContent;
    if (page) {
      const parsed=corporateContentSchema.safeParse(JSON.parse(page.bodyJson));
      if (parsed.success) content=parsed.data;
    }
    return Response.json({content,status:page?.status??"draft",updatedAt:page?.updatedAt??null},{headers:{"cache-control":"no-store"}});
  } catch (error) {
    return Response.json({error:"Could not read content configuration.",detail:error instanceof Error ? error.name : "unknown"},{status:503});
  }
}

export async function PUT(request:Request) {
  const user=await requireAdminApi();
  if (user instanceof Response) return user;
  if (!canEdit(user.role)) return Response.json({error:"Content editor access required."},{status:403});
  if (!process.env.DATABASE_URL) return Response.json({error:"Neon DATABASE_URL is not configured for this deployment."},{status:503});
  const parsed=updateSchema.safeParse(await request.json().catch(()=>null));
  if (!parsed.success) return Response.json({error:"Invalid content or unsupported asset.",details:parsed.error.issues.slice(0,3).map(i=>({path:i.path.join("."),message:i.message}))},{status:400});
  const {content,status}=parsed.data;
  const db=getNeonDb(), now=new Date().toISOString();
  try {
    await db.transaction(async tx=>{
      const [saved]=await tx.insert(contentPages).values({
        slug:corporateContentSlug,title:content.headline,status,bodyJson:JSON.stringify(content),updatedBy:user.email,updatedAt:now,
      }).onConflictDoUpdate({target:contentPages.slug,set:{
        title:content.headline,status,bodyJson:JSON.stringify(content),updatedBy:user.email,updatedAt:now,
      }}).returning({id:contentPages.id});
      await tx.insert(auditEvents).values({
        actorEmail:user.email,action:status==="published"?"content.publish":"content.save_draft",
        entityType:"contentPage",entityId:String(saved.id),
        dataJson:JSON.stringify({slug:corporateContentSlug,status,at:now}),
      });
    });
    return Response.json({ok:true,status,updatedAt:now},{headers:{"cache-control":"no-store"}});
  } catch (error) {
    console.error("Corporate content save failed", error instanceof Error ? error.name : "unknown");
    return Response.json({error:"Saving content failed. No confirmation of publication."},{status:503});
  }
}
