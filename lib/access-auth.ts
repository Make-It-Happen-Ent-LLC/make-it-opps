type AccessClaims = {
  aud?: string | string[];
  email?: string;
  exp?: number;
  iss?: string;
  nbf?: number;
};

type AccessJwk = JsonWebKey & { kid?: string; alg?: string; use?: string };

const decoder = new TextDecoder();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const keyCache = new Map<string, { expiresAt: number; keys: AccessJwk[] }>();

function decodeBase64Url(value: string): ArrayBuffer {
  const normalized = value.replaceAll('-', '+').replaceAll('_', '/');
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '='));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes.buffer;
}

function parseJsonPart<T>(value: string): T {
  return JSON.parse(decoder.decode(decodeBase64Url(value))) as T;
}

async function signingKeys(issuer: string): Promise<AccessJwk[]> {
  const cached = keyCache.get(issuer);
  if (cached && cached.expiresAt > Date.now()) return cached.keys;
  const response = await fetch(`${issuer}/cdn-cgi/access/certs`);
  if (!response.ok) throw new Error('Access signing keys are unavailable.');
  const body = await response.json() as { keys?: AccessJwk[] };
  if (!Array.isArray(body.keys) || !body.keys.length) throw new Error('Access signing keys are invalid.');
  keyCache.set(issuer, { keys: body.keys, expiresAt: Date.now() + 5 * 60 * 1000 });
  return body.keys;
}

/** Verify the Access assertion before copying an identity into application headers. */
export async function verifyAccessIdentity(
  token: string,
  teamDomain: string,
  audience: string,
): Promise<{ email: string } | null> {
  try {
    const issuerUrl = new URL(teamDomain);
    if (issuerUrl.protocol !== 'https:' || !issuerUrl.hostname.endsWith('.cloudflareaccess.com') || issuerUrl.pathname !== '/' || issuerUrl.search || issuerUrl.hash) return null;
    const issuer = issuerUrl.origin;
    const [encodedHeader, encodedClaims, encodedSignature, extra] = token.split('.');
    if (!encodedHeader || !encodedClaims || !encodedSignature || extra) return null;
    const header = parseJsonPart<{ alg?: string; kid?: string }>(encodedHeader);
    const claims = parseJsonPart<AccessClaims>(encodedClaims);
    const now = Math.floor(Date.now() / 1000);
    if (header.alg !== 'RS256' || !header.kid || claims.iss !== issuer ||
      !claims.email || !emailPattern.test(claims.email) ||
      !Number.isSafeInteger(claims.exp) || (claims.exp ?? 0) <= now ||
      (claims.nbf !== undefined && (!Number.isSafeInteger(claims.nbf) || claims.nbf > now)) ||
      !(typeof claims.aud === 'string' ? claims.aud === audience : Array.isArray(claims.aud) && claims.aud.includes(audience))) return null;

    const keys = await signingKeys(issuer);
    const jwk = keys.find((key) => key.kid === header.kid && key.kty === 'RSA' && (!key.alg || key.alg === 'RS256') && (!key.use || key.use === 'sig'));
    if (!jwk) return null;
    const publicKey = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const encodedMessage = new TextEncoder().encode(`${encodedHeader}.${encodedClaims}`);
    const message = new ArrayBuffer(encodedMessage.byteLength);
    new Uint8Array(message).set(encodedMessage);
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      publicKey,
      decodeBase64Url(encodedSignature),
      message,
    );
    return valid ? { email: claims.email.toLowerCase() } : null;
  } catch {
    return null;
  }
}
