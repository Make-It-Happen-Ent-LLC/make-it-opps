/** Preview-only home takeover. Keep production's existing homepage unchanged. */
type Env = Record<string, string | undefined>;
export function isFunnelFrontDoorEnabled(env: Env): boolean {
  return env.VERCEL_ENV === 'preview' && (
    env.DJYS_FUNNEL_FRONT_DOOR_ENABLED === 'true' ||
    env.VERCEL_GIT_COMMIT_REF === 'astra/expert-polish'
  );
}
export function isConciergePreviewEnabled(env: Env): boolean {
  return env.VERCEL_ENV === 'preview' && env.DJYS_RETELL_PREVIEW_ENABLED === 'true';
}
