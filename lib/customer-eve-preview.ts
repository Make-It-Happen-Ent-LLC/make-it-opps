import { gatewayRuntimeReady } from './gateway-runtime.ts';

// Do not advertise a concierge without a complete hosted customer runtime.
export function customerEveEnabled(env: Record<string, string | undefined> = process.env, requestHeaders?: Pick<Headers, 'get'>) {
  return env.VERCEL_ENV === 'preview' &&
    env.DJYS_EVE_CUSTOMER_PREVIEW === 'true' &&
    Boolean(env.DATABASE_URL && gatewayRuntimeReady(env, requestHeaders)) &&
    (env.DJYS_EVE_SESSION_SECRET?.length ?? 0) >= 32 &&
    (env.RATE_LIMIT_SALT?.length ?? 0) >= 32;
}
