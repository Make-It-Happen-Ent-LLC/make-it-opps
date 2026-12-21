import { eq } from "drizzle-orm";
import type { getNeonDb } from "@/db/neon";
import { attributionTouches, auditEvents, clientGroups, contacts, leadNotes, leads, tasks } from "../db/neon-schema.ts";

type NeonDatabase = ReturnType<typeof getNeonDb>;

export interface NeonInquiryInput {
  firstName: string;
  lastName?: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  city?: string | null;
  eventType: string;
  eventDate?: string | null;
  venue?: string | null;
  guestCount?: number | null;
  budgetRange?: string | null;
  details?: string | null;
  source: string;
  sourcePage: string;
  submissionKey: string;
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
}

export async function persistNeonInquiry(db: NeonDatabase, input: NeonInquiryInput): Promise<{leadId:number;duplicate:boolean}> {
  const email = input.email.trim().toLowerCase();
  const [known] = await db.select({id:leads.id}).from(leads).where(eq(leads.submissionKey,input.submissionKey)).limit(1);
  if (known) return {leadId:known.id,duplicate:true};
  const name = input.company?.trim() || [input.firstName,input.lastName].filter(Boolean).join(" ");
  const priority = ["Corporate event","Gala / nonprofit"].includes(input.eventType) ? "high" : "normal";
  const nextActionAt = new Date(Date.now() + 4*60*60*1000).toISOString();
  try {
    return await db.transaction(async tx => {
      const [existing] = await tx.select({id:leads.id}).from(leads).where(eq(leads.submissionKey,input.submissionKey)).limit(1);
      if(existing) return {leadId:existing.id,duplicate:true};
      // An anonymous email match is not authorization to edit a CRM contact.
      const [createdContact] = await tx.insert(contacts).values({
        firstName:input.firstName,lastName:input.lastName??"",email,
        phone:input.phone??null,company:input.company??null,city:input.city??null,contactType:"prospect",
      }).onConflictDoNothing({target:contacts.email}).returning({id:contacts.id});
      const contact = createdContact ?? (await tx.select({id:contacts.id}).from(contacts)
        .where(eq(contacts.email,email)).limit(1))[0];
      if (!contact) throw new Error("Inquiry contact unavailable");
      const [group] = await tx.insert(clientGroups).values({
        name,primaryContactId:contact.id,eventType:input.eventType,status:"prospect",
      }).returning({id:clientGroups.id});
      const [lead] = await tx.insert(leads).values({
        contactId:contact.id,clientGroupId:group.id,eventType:input.eventType,
        eventDate:input.eventDate||null,venue:input.venue??null,city:input.city??null,
        guestCount:input.guestCount??null,budgetRange:input.budgetRange??null,
        message:input.details??null,source:input.source,sourcePage:input.sourcePage,
        submissionKey:input.submissionKey,stage:"new",priority,nextActionAt,
      }).returning({id:leads.id});
      if (!createdContact) {
        await tx.insert(leadNotes).values({
          leadId:lead.id, authorEmail:"anonymous-inquiry",
          body:"Unverified contact details submitted with this inquiry (review before changing the CRM contact): " +
            JSON.stringify({firstName:input.firstName,lastName:input.lastName??null,phone:input.phone??null,company:input.company??null,city:input.city??null}),
        });
      }
      await tx.insert(attributionTouches).values({
        leadId:lead.id,source:input.utmSource||input.source,medium:input.utmMedium??null,
        campaign:input.utmCampaign??null,content:input.utmContent??null,
        landingPage:input.sourcePage,referrer:input.referrer??null,
      });
      await tx.insert(tasks).values({
        title:`Review new ${input.eventType.toLowerCase()} inquiry — ${name}`,
        description:input.eventDate?`Requested date: ${input.eventDate}`:"No date supplied.",
        priority,status:"open",dueAt:nextActionAt,leadId:lead.id,
      });
      await tx.insert(auditEvents).values({
        actorEmail:email,action:"inquiry.submitted",entityType:"lead",entityId:String(lead.id),
        dataJson:JSON.stringify({source:input.source,sourcePage:input.sourcePage,notification:"pending"}),
      });
      return {leadId:lead.id,duplicate:false};
    });
  } catch(error) {
    const [duplicate] = await db.select({id:leads.id}).from(leads).where(eq(leads.submissionKey,input.submissionKey)).limit(1);
    if(duplicate) return {leadId:duplicate.id,duplicate:true};
    throw error;
  }
}
