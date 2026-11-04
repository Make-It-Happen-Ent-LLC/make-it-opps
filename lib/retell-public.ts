type Env = Record<string, string | undefined>;

export type PublicRetellConfig = {
  publicKey?: string;
  chatAgentId?: string;
  voicePublicKey?: string;
  voiceAgentId?: string;
};

export function publicRetellConfig(env: Env): PublicRetellConfig | null {
  const previewAllowed = env.VERCEL_ENV === 'preview' || env.NODE_ENV === 'development';
  if (!previewAllowed || env.DJYS_RETELL_PREVIEW_ENABLED !== 'true') return null;

  const publicKey = env.DJYS_RETELL_PUBLIC_KEY?.trim();
  const chatAgentId = env.DJYS_RETELL_CHAT_AGENT_ID?.trim();
  const voicePublicKey = env.DJYS_RETELL_VOICE_PUBLIC_KEY?.trim();
  const voiceAgentId = env.DJYS_RETELL_VOICE_AGENT_ID?.trim();
  const hasChatPair = Boolean(publicKey && chatAgentId);
  const hasVoicePair = Boolean(voicePublicKey && voiceAgentId);

  if (!hasChatPair && !hasVoicePair) return null;
  if (Boolean(publicKey) !== Boolean(chatAgentId)) return null;
  if (Boolean(voicePublicKey) !== Boolean(voiceAgentId)) return null;

  return {
    ...(hasChatPair ? { publicKey, chatAgentId } : {}),
    ...(hasVoicePair ? { voicePublicKey, voiceAgentId } : {}),
  };
}

export function isPublicRetellEnabled(env: Env): boolean {
  return publicRetellConfig(env) !== null;
}
