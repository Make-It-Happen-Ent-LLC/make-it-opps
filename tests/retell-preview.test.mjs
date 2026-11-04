import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getRetellPreviewConfig } from '../lib/retell-preview.ts';

const preview = (extra = {}) => ({
  VERCEL_ENV: 'preview',
  NODE_ENV: 'production',
  DJYS_RETELL_PREVIEW_ENABLED: 'true',
  DJYS_RETELL_PUBLIC_KEY: 'key_AAAAAAAA111111',
  DJYS_RETELL_CHAT_AGENT_ID: 'agent_chat_abcdefgh1234',
  ...extra,
});

test('Retell stays fail-closed unless explicitly enabled', () => {
  assert.equal(getRetellPreviewConfig(preview({ DJYS_RETELL_PREVIEW_ENABLED: 'false' })), null);
  assert.equal(getRetellPreviewConfig(preview({ DJYS_RETELL_PREVIEW_ENABLED: '' })), null);
});

test('Retell cannot load on production even if preview toggle and keys are present', () => {
  assert.equal(getRetellPreviewConfig(preview({ VERCEL_ENV: 'production' })), null);
  assert.equal(getRetellPreviewConfig(preview({ VERCEL_ENV: '' })), null);
});

test('Retell cannot load without a valid public-key and agent pairing', () => {
  assert.equal(getRetellPreviewConfig(preview({ DJYS_RETELL_PUBLIC_KEY: '' })), null);
  assert.equal(getRetellPreviewConfig(preview({ DJYS_RETELL_CHAT_AGENT_ID: '' })), null);
  assert.equal(getRetellPreviewConfig(preview({ DJYS_RETELL_CHAT_AGENT_ID: '"><script>alert(1)</script>' })), null);
  assert.equal(getRetellPreviewConfig(preview({ DJYS_RETELL_PUBLIC_KEY: 'sk_secret_key' })), null);
});

test('Retell chat-only widget uses public fields, not private API credentials', () => {
  const config = getRetellPreviewConfig(preview({ RETELL_API_KEY: 'private_test_secret' }));
  assert.deepEqual(config, {
    mode: 'chat',
    chat: { publicKey: 'key_AAAAAAAA111111', agentId: 'agent_chat_abcdefgh1234' },
    voice: null,
  });
  assert.doesNotMatch(JSON.stringify(config), /private_test_secret/);
});

test('Retell enables voice only with matching voice public key and agent ID', () => {
  const partial = getRetellPreviewConfig(preview({ DJYS_RETELL_VOICE_PUBLIC_KEY: 'key_VVVVVVVV111111' }));
  assert.equal(partial?.mode, 'chat');
  const hybrid = getRetellPreviewConfig(preview({
    DJYS_RETELL_VOICE_PUBLIC_KEY: 'key_VVVVVVVV111111',
    DJYS_RETELL_VOICE_AGENT_ID: 'agent_voice_abcdefgh1234',
  }));
  assert.deepEqual(hybrid, {
    mode: 'hybrid',
    chat: { publicKey: 'key_AAAAAAAA111111', agentId: 'agent_chat_abcdefgh1234' },
    voice: { publicKey: 'key_VVVVVVVV111111', agentId: 'agent_voice_abcdefgh1234' },
  });
  const voiceOnly = getRetellPreviewConfig(preview({
    DJYS_RETELL_CHAT_AGENT_ID: '',
    DJYS_RETELL_PUBLIC_KEY: '',
    DJYS_RETELL_VOICE_PUBLIC_KEY: 'key_VVVVVVVV111111',
    DJYS_RETELL_VOICE_AGENT_ID: 'agent_voice_abcdefgh1234',
  }));
  assert.equal(voiceOnly?.mode, 'voice');
});

test('Retell widget is isolated and preview route cannot render outside preview', () => {
  const widget = readFileSync(new URL('../app/components/retell/RetellPreviewWidget.tsx', import.meta.url), 'utf8');
  const page = readFileSync(new URL('../app/retell-preview/page.tsx', import.meta.url), 'utf8');
  assert.match(widget, /retell-widget-v2\.js/);
  assert.match(widget, /id="retell-widget"/);
  assert.doesNotMatch(widget, /type="module"/);
  assert.doesNotMatch(widget, /id="djys-retell-preview-widget"/);
  assert.match(widget, /getRetellPreviewConfig/);
  assert.doesNotMatch(widget, /RETELL_API_KEY|DATABASE_URL|CLERK_SECRET_KEY/);
  assert.match(page, /notFound/);
  assert.doesNotMatch(page, /EveLauncher|api\/inquiries/);
});
