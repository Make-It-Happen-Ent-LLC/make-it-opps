// Do not advertise a concierge without a complete hosted customer runtime.
export function customerEveEnabled(env: Record<string, string | undefined> = process.env) {
  return env.VERCEL_ENV === 'preview' &&
    env.DJYS_EVE_CUSTOMER_PREVIEW === 'true' &&
    Boolean(env.DATABASE_URL && (env.VERCEL_OIDC_TOKEN || env.AI_GATEWAY_API_KEY)) &&
    (env.DJYS_EVE_SESSION_SECRET?.length ?? 0) >= 32 &&
    (env.RATE_LIMIT_SALT?.length ?? 0) >= 32;
}
