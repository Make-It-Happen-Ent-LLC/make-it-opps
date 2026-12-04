type Environment = Readonly<Record<string, string | undefined>>;
type RequestHeaders = Pick<Headers, 'get'>;

/** Readiness only. The Gateway SDK authenticates the credential; this does not authorize a caller. */
export function gatewayRuntimeReady(env: Environment, requestHeaders?: RequestHeaders): boolean {
  return Boolean(env.AI_GATEWAY_API_KEY || env.VERCEL_OIDC_TOKEN ||
    (env.VERCEL_ENV === 'preview' && requestHeaders?.get('x-vercel-oidc-token')));
}
