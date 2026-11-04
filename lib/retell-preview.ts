/**
 * Preview-only Retell widget configuration. Return null on any uncertain
 * deployment or incomplete provider setup. No server-side API credentials
 * may be forwarded to the embedded public widget.
 */
type Environment = Record<string, string | undefined>;

export type RetellPreviewConfig = {
  mode: 'chat' | 'voice' | 'hybrid';
  chat: { publicKey: string; agentId: string } | null;
  voice: { publicKey: string; agentId: string } | null;
};

const PUBLIC_KEY = /^(?:key|public_key|pk)_[A-Za-z0-9_-]{8,200}$/;
const AGENT_ID = /^agent_[A-Za-z0-9_-]{6,200}$/;

export function isRetellPreviewEnvironment(env: Environment): boolean {
  // Explicitly deny production; dev is for local inspection only.
  return env.VERCEL_ENV === 'preview'
    || (env.VERCEL_ENV === undefined && env.NODE_ENV === 'development');
}

export function getRetellPreviewConfig(env: Environment): RetellPreviewConfig | null {
  if (!isRetellPreviewEnvironment(env) || env.DJYS_RETELL_PREVIEW_ENABLED !== 'true') return null;

  const pair = (key: string | undefined, id: string | undefined) => {
    if (!key || !id || !PUBLIC_KEY.test(key) || !AGENT_ID.test(id)) return null;
    return { publicKey: key, agentId: id };
  };

  const chat = pair(env.DJYS_RETELL_PUBLIC_KEY, env.DJYS_RETELL_CHAT_AGENT_ID);
  const voice = pair(env.DJYS_RETELL_VOICE_PUBLIC_KEY, env.DJYS_RETELL_VOICE_AGENT_ID);
  if (!chat && !voice) return null;
  return { mode: chat && voice ? 'hybrid' : chat ? 'chat' : 'voice', chat, voice };
}
