import type { OmniRouteConfig } from "./omniroute-model.ts";

/** Real, low-token model + function-call smoke test. No simulated fallback. */
export async function runOmniRoutePreflight(
  config: OmniRouteConfig,
  fetchFn: typeof fetch = fetch,
): Promise<{ completion: boolean; toolCalling: boolean; model: string }> {
  const url = config.baseURL + "/chat/completions";
  async function attempt(body: Record<string,unknown>) {
    const response = await fetchFn(url, {
      method: "POST",
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        stream: false,
        max_tokens: 96,
        ...body,
      }),
      signal: AbortSignal.timeout(20000),
      cache: "no-store",
    });
    if (!response.ok) {
      // Do not return provider response bodies; they sometimes contain secrets.
      throw new Error(`OmniRoute rejected a model request (HTTP ${response.status}).`);
    }
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object" || !("choices" in payload) ||
        !Array.isArray(payload.choices)) {
      throw new Error("OmniRoute returned an invalid OpenAI-compatible completion.");
    }
    return payload.choices[0] as { message?: {content?: string|null;tool_calls?:Array<{function?:{name?:string;arguments?:string}}>}} | undefined;
  }

  const completion = await attempt({
    messages: [
      { role:"system",content:"Return one short answer." },
      { role:"user",content:"What is four plus five?" },
    ],
  });
  if (typeof completion?.message?.content !== "string" ||
      !completion.message.content.trim()) {
    throw new Error("OmniRoute did not return a usable text completion.");
  }
  const tool = await attempt({
    messages: [
      {role:"user",content:"Call lookup_services for the wedding service and do not answer using text."},
    ],
    tools:[{
      type:"function",
      function:{
        name:"lookup_services",
        description:"Read a DJ YS service category",
        parameters:{ type:"object",properties:{service:{type:"string"}},required:["service"],additionalProperties:false },
      },
    }],
    tool_choice:{type:"function",function:{name:"lookup_services"}},
  });
  if (!tool?.message?.tool_calls?.some(call => call.function?.name === "lookup_services")) {
    throw new Error("OmniRoute model failed the required tool calling challenge.");
  }
  return { completion: true, toolCalling: true, model: config.model };
}
