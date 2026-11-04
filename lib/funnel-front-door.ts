/** Preview-only home takeover. Keep existing public homepage as the default. */
type Env = Record<string, string | undefined>;
export function isFunnelFrontDoorEnabled(env: Env): boolean {
  return env.VERCEL_ENV === 'preview' && env.DJYS_FUNNEL_FRONT_DOOR_ENABLED === 'true';
}
export function isConciergePreviewEnabled(env: Env): boolean {
  return env.VERCEL_ENV === 'preview' && env.DJYS_RETELL_PREVIEW_ENABLED === 'true';
}
