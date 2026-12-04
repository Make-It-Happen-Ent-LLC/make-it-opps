// The pilot must remain disabled on all production and public deployments.
export function voiceBookingPreviewEnabled() {
  return process.env.VERCEL_ENV === 'preview' &&
    process.env.DJYS_VOICE_PREVIEW === 'true' &&
    Boolean((process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY) && process.env.DATABASE_URL) &&
    (process.env.RATE_LIMIT_SALT?.length ?? 0) >= 32;
}
