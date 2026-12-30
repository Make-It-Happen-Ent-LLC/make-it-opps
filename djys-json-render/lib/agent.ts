import { ToolLoopAgent, tool, isStepCount, createGateway } from "ai";
import { z } from "zod";
import { publishedSpec, draftSpec } from "./store.ts";
import { specStore } from "./spec-store.ts";
import { catalogComponentNames } from "./catalog.ts";

// Gateway auth = Vercel project OIDC (same rule as production DJ YS repo:
// no static gateway key). Locally: `vercel link` + env pull writes
// VERCEL_OIDC_TOKEN to .env.local (names only in docs/reports). Deployed on
// Vercel, the platform injects VERCEL_OIDC_TOKEN automatically.
// AI_GATEWAY_API_KEY is accepted only as a local-dev override name.
const gatewayToken = () => process.env.VERCEL_OIDC_TOKEN ?? process.env.AI_GATEWAY_API_KEY;
export const hasGatewayAuth = () => Boolean(gatewayToken());
/** @deprecated name kept for older imports */
export const hasGatewayKey = hasGatewayAuth;

export const specTools = {
  list_specs: tool({
    description: "List page specs with draft/published versions",
    inputSchema: z.strictObject({}),
    execute: async () => (await specStore.list()).map((d) => ({
      slug: d.slug, title: d.title, route: d.route,
      published: publishedSpec(d)?.version, draft: draftSpec(d)?.version,
    })),
  }),
  read_spec: tool({
    description: "Read a spec (draft if present, else published)",
    inputSchema: z.strictObject({ slug: z.string() }),
    execute: async ({ slug }) => {
      const doc = await specStore.read(slug);
      if (!doc) return { error: `unknown spec ${slug}` };
      const v = draftSpec(doc);
      return { slug, version: v?.version, status: v?.status, spec: v?.spec };
    },
  }),
  save_spec_draft: tool({
    description: `Save a new draft version. Component types must be catalog entries: ${catalogComponentNames.join(", ")}`,
    inputSchema: z.strictObject({ slug: z.string(), title: z.string(), route: z.string(), spec: z.unknown(), note: z.string() }),
    execute: async ({ slug, title, route, spec, note }) => {
      const doc = await specStore.saveDraft(slug, title, route, spec, note);
      return { slug, draftVersion: draftSpec(doc)?.version, status: "draft saved; not published" };
    },
  }),
  publish_spec: tool({
    description: "Publish the latest draft (version flip; preview updates without redeploy)",
    inputSchema: z.strictObject({ slug: z.string() }),
    execute: async ({ slug }) => {
      const doc = await specStore.publish(slug);
      return { slug, publishedVersion: publishedSpec(doc)?.version, status: "published" };
    },
  }),
};

export function makeAgent() {
  const token = gatewayToken();
  // Default = Token Pass featured model: team AI Gateway credit balance is
  // zero (verified 2026-12-30, gateway error), Token Pass allowance covers
  // featured open-weight models via OIDC. Set DJYS_PREVIEW_MODEL to
  // google/gemini-2.5-flash-lite (production repo model) once gateway
  // credits are topped up.
  const modelId = process.env.DJYS_PREVIEW_MODEL ?? "zai/glm-5.3-flash";
  return new ToolLoopAgent({
    // Explicitly bind the ephemeral project OIDC credential, not a static key.
    model: token ? createGateway({ apiKey: token })(modelId) : modelId,
    instructions: "You edit DJ YS page specs using typed tools only. Save drafts; publish only when explicitly asked. Report slug and version numbers. Never invent customer data.",
    stopWhen: isStepCount(8),
    tools: specTools,
  });
}

type ToolName = keyof typeof specTools;
async function runTool(name: ToolName, input: never) {
  const t = specTools[name] as unknown as { execute: (i: never, o?: unknown) => Promise<unknown> };
  return { tool: name, result: await t.execute(input) };
}

/** Deterministic local fallback when no gateway key is present. Executes the
 *  same typed tools from simple commands; clearly labeled in the UI/API. */
export async function fallbackAgent(prompt: string) {
  const p = prompt.trim();
  const calls: unknown[] = [];
  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  let m: RegExpMatchArray | null;
  if (/^(list|show).*(spec|page)/i.test(p) || p === "list") {
    calls.push(await runTool("list_specs", {} as never));
  } else if ((m = p.match(/^publish\s+([a-z0-9-]+)/i))) {
    calls.push(await runTool("publish_spec", { slug: m[1] } as never));
  } else if ((m = p.match(/^(read|show)\s+([a-z0-9-]+)/i))) {
    calls.push(await runTool("read_spec", { slug: m[2] } as never));
  } else if ((m = p.match(/^add blog post\s+(.+)/i))) {
    const title = m[1].trim(); const slug = `blog-${slugify(title)}`;
    const base = await specStore.read("blog-wedding-music-cues");
    const spec = JSON.parse(JSON.stringify(draftSpec(base!)!.spec));
    spec.elements.post.props.headline = title;
    spec.elements.post.props.body = `Draft post: ${title}. Edit this draft, then publish when ready.`;
    calls.push(await runTool("save_spec_draft", { slug, title: `Blog post: ${title}`, route: `/blog/${slugify(title)}`, spec, note: "fallback agent: add blog post" } as never));
  } else if ((m = p.match(/^set headline (?:on )?([a-z0-9-]+) to (.+)/i))) {
    const doc = await specStore.read(m[1]);
    if (!doc) return { mode: "fallback" as const, text: `Unknown spec ${m[1]}. Try "list specs".`, calls };
    const spec = JSON.parse(JSON.stringify(draftSpec(doc)!.spec));
    const first = Object.values(spec.elements).find((e) => (e as { props: { headline: unknown } }).props?.headline) as { props: { headline: string } } | undefined;
    if (first) first.props.headline = m[2].trim();
    calls.push(await runTool("save_spec_draft", { slug: doc.slug, title: doc.title, route: doc.route, spec, note: "fallback agent: set headline" } as never));
  } else {
    return { mode: "fallback" as const, text: 'Fallback commands: "list specs" · "read <slug>" · "add blog post <title>" · "set headline <slug> to <text>" · "publish <slug>"', calls };
  }
  return { mode: "fallback" as const, text: `Executed ${calls.map((c) => (c as { tool: string }).tool).join(", ")} (deterministic local fallback, no model call).`, calls };
}
