import { z } from "zod";

/**
 * Content/data contract shared by the JSON Render Next renderer and admin CMS.
 * Only whitelisted first-party media and booking links can enter published specs.
 */
export const corporateSegmentSchema = z.enum(["general", "expo", "holiday", "gala", "brand"]);
export type CorporateSegment = z.infer<typeof corporateSegmentSchema>;

const mediaPath = z.string().regex(/^\/media\/[a-z0-9][a-z0-9/_-]*\.(?:webp|jpg|jpeg|png|mp4)$/i);
const localBookingLink = z.string().regex(/^\/(?:booking|contact)(?:\?event=corporate)?$/);
const copy = (max: number) => z.string().trim().min(1).max(max);

export const corporateContentSchema = z.object({
  schemaVersion: z.literal(1),
  eyebrow: copy(90),
  headline: copy(160),
  intro: copy(640),
  carouselLabel: copy(90),
  carouselTitle: copy(160),
  ctaHref: localBookingLink,
  slides: z.array(z.object({
    kind: z.enum(["image", "video"]),
    src: mediaPath,
    poster: mediaPath.optional(),
    alt: copy(220),
    label: copy(90),
    caption: copy(220),
  }).strict()).min(3).max(8),
  variants: z.object({
    general: z.object({ eyebrow: copy(90), subheadline: copy(280), question: copy(200), placeholder: copy(180) }).strict(),
    expo: z.object({ eyebrow: copy(90), subheadline: copy(280), question: copy(200), placeholder: copy(180) }).strict(),
    holiday: z.object({ eyebrow: copy(90), subheadline: copy(280), question: copy(200), placeholder: copy(180) }).strict(),
    gala: z.object({ eyebrow: copy(90), subheadline: copy(280), question: copy(200), placeholder: copy(180) }).strict(),
    brand: z.object({ eyebrow: copy(90), subheadline: copy(280), question: copy(200), placeholder: copy(180) }).strict(),
  }).strict(),
}).strict();
export type CorporateContent = z.infer<typeof corporateContentSchema>;

export const defaultCorporateContent: CorporateContent = {
  schemaVersion: 1,
  eyebrow: "MAKE IT HAPPEN / CORPORATE",
  headline: "An event that feels as exceptional as the work behind it.",
  intro: "A confident DJ and emcee partner for exhibitions, brand activations, galas and company celebrations. Every cue serves the room and the program.",
  carouselLabel: "REAL CORPORATE PERFORMANCE",
  carouselTitle: "Different brands. One standard: read the room.",
  ctaHref: "/booking?event=corporate",
  slides: [
    {kind:"image", src:"/media/redesign/corporate-ces-wide-1280.webp", alt:"DJ YS performing at an exhibition booth beneath TCL signage", label:"TCL / Exhibition floor",caption:"The exhibition floor, in motion."},
    {kind:"video", src:"/media/selected/ces-audiocu-portrait.mp4",poster:"/media/selected/ces-audiocu-poster.jpg", alt:"DJ YS performing at the AudioCu booth at CES in Las Vegas",label:"AudioCu / CES Las Vegas",caption:"Real movement, captured during the event."},
    {kind:"image",src:"/media/drive/corporate-yahoo-1280.webp",alt:"DJ YS at the decks in a yellow Yahoo shirt",label:"Yahoo / Branded event",caption:"The right energy for the setting."},
    {kind:"image",src:"/media/drive/corporate-verizon-1280.webp",alt:"DJ YS at a branded Verizon event",label:"Verizon / Corporate event",caption:"Performance built around the people in the room."},
  ],
  variants: {
    general:{eyebrow:"TAILORED TO YOUR EVENT",subheadline:"A good corporate event balances an exact schedule with the energy people remember.",question:"What would make this event a success for your team?",placeholder:"Audience, program, goals or a specific moment…"},
    expo:{eyebrow:"EXHIBITIONS + BRAND ACTIVATIONS",subheadline:"Keep the booth active without losing the brand message, traffic flow or production cues.",question:"What should guests do or feel at your activation?",placeholder:"Booth traffic, product moment, stage cue…"},
    holiday:{eyebrow:"COMPANY CELEBRATIONS",subheadline:"Honor the team, land the remarks and make the celebration feel genuinely earned.",question:"What's the atmosphere you want after the formal program?",placeholder:"Awards, dancing, music direction, team culture…"},
    gala:{eyebrow:"GALAS + NONPROFITS",subheadline:"Honor the cause and program while maintaining momentum between the important moments.",question:"Which moments must run precisely?",placeholder:"Program cues, honorees, auction or fundraising transitions…"},
    brand:{eyebrow:"PRODUCT + BRAND EXPERIENCES",subheadline:"Create a distinctive soundtrack that stays aligned with the brand, talent and message.",question:"What should the audience remember about your brand?",placeholder:"Audience, campaign, launch and creative direction…"},
  },
};

export function safeCorporateContent(data: unknown): CorporateContent {
  const result = corporateContentSchema.safeParse(data);
  return result.success ? result.data : defaultCorporateContent;
}

const contextSchema = z.object({
  utmSource: z.string().max(80).optional(),
  utmCampaign: z.string().max(120).optional(),
  referrerHost: z.string().max(120).optional(),
  intent: z.string().max(80).optional(),
}).strict();
export type DecisionContext = z.infer<typeof contextSchema>;

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.toLowerCase().trim().replace(/[^a-z0-9 ._/-]/g, "").slice(0,max) : "";
}

export function normalizeDecisionContext(raw: unknown): DecisionContext {
  const v = raw && typeof raw === "object" ? raw as Record<string,unknown> : {};
  let referrerHost="";
  const rawReferrer=v.referrer ?? v.referrerHost;
  if (typeof rawReferrer === "string") {
    try {
      const parsed = new URL(rawReferrer.startsWith("http")?rawReferrer:"https://"+rawReferrer);
      if (["http:","https:"].includes(parsed.protocol)) referrerHost=parsed.hostname.toLowerCase().slice(0,120);
    } catch { referrerHost=""; }
  }
  const input = {
    utmSource:clean(v.utmSource??v.utm_source,80),
    utmCampaign:clean(v.utmCampaign??v.utm_campaign,120),
    referrerHost,
    intent:clean(v.intent,80),
  };
  return contextSchema.parse(Object.fromEntries(Object.entries(input).filter(([,value])=>Boolean(value))));
}

export function deterministicSegment(raw: unknown): CorporateSegment {
  const v=normalizeDecisionContext(raw);
  const intent=v.intent ?? "";
  if (/holiday|company.party|team.celebration/.test(intent)) return "holiday";
  if (/expo|trade.show|convention/.test(intent)) return "expo";
  if (/gala|nonprofit|fundrais/.test(intent)) return "gala";
  if (/brand|activation|launch/.test(intent)) return "brand";
  const signal=[v.utmSource,v.utmCampaign,v.referrerHost].filter(Boolean).join(" ");
  if (/gala|nonprofit|fundrais/.test(signal)) return "gala";
  if (/expo|trade.show|ces|conference|convention/.test(signal)) return "expo";
  if (/holiday|party|year.end|christmas/.test(signal)) return "holiday";
  if (/brand|activation|launch|retail/.test(signal)) return "brand";
  return "general";
}

export function buildCorporateSpec(content: CorporateContent, segment: CorporateSegment) {
  const variant=content.variants[segment];
  return {
    root:"corporate",
    elements:{
      corporate:{type:"CorporateLayout",props:{},children:["heading","carousel","brief"]},
      heading:{type:"CorporateHeading",props:{eyebrow:content.eyebrow,heading:content.headline,intro:content.intro},children:[]},
      carousel:{type:"CorporateCarousel",props:{label:content.carouselLabel,title:content.carouselTitle,slides:content.slides},children:[]},
      brief:{type:"CorporateBrief",props:{segment,eyebrow:variant.eyebrow,subheadline:variant.subheadline,question:variant.question,placeholder:variant.placeholder,ctaHref:content.ctaHref},children:[]}
    }
  };
}
