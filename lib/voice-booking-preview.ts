import { gatewayRuntimeReady } from './gateway-runtime.ts';

// The pilot must remain disabled on all production and public deployments.
export function voiceBookingPreviewEnabled(requestHeaders?: Pick<Headers, 'get'>) {
  return process.env.VERCEL_ENV === 'preview' &&
    process.env.DJYS_VOICE_PREVIEW === 'true' &&
    Boolean(gatewayRuntimeReady(process.env, requestHeaders) && process.env.DATABASE_URL) &&
    (process.env.RATE_LIMIT_SALT?.length ?? 0) >= 32;
}
