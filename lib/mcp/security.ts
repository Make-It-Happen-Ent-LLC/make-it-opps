import { capabilitiesForRole } from "./capabilities";
import { McpHttpError, type McpConfig, type McpIdentity } from "./types";

const encoder = new TextEncoder();
const BEARER_PATTERN = /^djys_mcp_[A-Za-z0-9_-]{43,96}$/;

type TokenRow = {
  tokenId: string;
  staffEmail: string;
  displayName: string;
  role: string;
  staffActive: number;
  audience: string;
  expiresAt: string;
  revokedAt: string | null;
};

function bytesToHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sha256(value: string): Promise<string> {
  return bytesToHex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
}

export async function hashMcpToken(token: string, pepper: string, audience: string): Promise<string> {
  return sha256(`${pepper}\u0000${audience}\u0000${token}`);
}

async function requestFingerprint(request: Request, pepper: string): Promise<string> {
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const userAgent = (request.headers.get("user-agent") ?? "unknown").slice(0, 240);
  return sha256(`${pepper}\u0000mcp-request\u0000${ip}\u0000${userAgent}`);
}

function extractBearerToken(request: Request): string {
  if (new URL(request.url).searchParams.has("access_token")) {
    throw new McpHttpError(400, -32600, "TOKEN_IN_QUERY_FORBIDDEN", "Bearer tokens must use the Authorization header.");
  }

  const authorization = request.headers.get("authorization");
  if (!authorization) {
    throw new McpHttpError(401, -32001, "AUTH_REQUIRED", "Authentication required.");
  }
  const match = /^Bearer ([^\s]+)$/.exec(authorization);
  if (!match || !BEARER_PATTERN.test(match[1])) {
    throw new McpHttpError(401, -32001, "AUTH_INVALID", "Authentication failed.");
  }
  return match[1];
}

export async function consumeMcpRateLimit(
  db: D1Database,
  subjectKey: string,
  bucket: string,
  limit: number,
  windowMs: number,
): Promise<void> {
  const windowStart = Math.floor(Date.now() / windowMs) * windowMs;
  const now = new Date().toISOString();
  const write = await db
    .prepare(
      `INSERT INTO mcp_rate_limits (subject_key, bucket, window_start, count, updated_at)
       VALUES (?, ?, ?, 1, ?)
       ON CONFLICT(subject_key, bucket, window_start)
       DO UPDATE SET count = count + 1, updated_at = excluded.updated_at`,
    )
    .bind(subjectKey, bucket, windowStart, now)
    .run();
  if (!write.success) {
    throw new McpHttpError(503, -32603, "RATE_LIMIT_UNAVAILABLE", "MCP is temporarily unavailable.");
  }

  const row = await db
    .prepare(
      `SELECT count FROM mcp_rate_limits
       WHERE subject_key = ? AND bucket = ? AND window_start = ? LIMIT 1`,
    )
    .bind(subjectKey, bucket, windowStart)
    .first<{ count: number }>();
  if (!row) {
    throw new McpHttpError(503, -32603, "RATE_LIMIT_UNAVAILABLE", "MCP is temporarily unavailable.");
  }
  if (row.count > limit) {
    const retryAfter = Math.max(1, Math.ceil((windowStart + windowMs - Date.now()) / 1000));
    throw new McpHttpError(429, -32002, "RATE_LIMITED", "Rate limit exceeded.", retryAfter);
  }
}

export async function authenticateMcpRequest(
  request: Request,
  config: McpConfig,
): Promise<McpIdentity> {
  const fingerprint = await requestFingerprint(request, config.tokenPepper);
  await consumeMcpRateLimit(config.db, `request:${fingerprint}`, "auth", 60, 60_000);

  const token = extractBearerToken(request);
  const audience = config.resourceUrl.toString();
  const tokenHash = await hashMcpToken(token, config.tokenPepper, audience);
  const row = await config.db
    .prepare(
      `SELECT
         token.id AS tokenId,
         token.staff_email AS staffEmail,
         staff.display_name AS displayName,
         staff.role AS role,
         staff.active AS staffActive,
         token.audience AS audience,
         token.expires_at AS expiresAt,
         token.revoked_at AS revokedAt
       FROM mcp_access_tokens AS token
       INNER JOIN staff_members AS staff ON staff.email = token.staff_email
       WHERE token.token_hash = ? AND token.audience = ?
       LIMIT 1`,
    )
    .bind(tokenHash, audience)
    .first<TokenRow>();

  const expiresAt = row ? Date.parse(row.expiresAt) : Number.NaN;
  if (
    !row ||
    row.staffActive !== 1 ||
    row.revokedAt !== null ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= Date.now() ||
    row.audience !== audience
  ) {
    throw new McpHttpError(401, -32001, "AUTH_INVALID", "Authentication failed.");
  }

  const capabilities = capabilitiesForRole(row.role);
  if (capabilities.size === 0) {
    throw new McpHttpError(403, -32003, "ROLE_FORBIDDEN", "This staff role has no MCP access.");
  }

  await consumeMcpRateLimit(config.db, `token:${row.tokenId}`, "request", 120, 60_000);
  const usage = await config.db
    .prepare("UPDATE mcp_access_tokens SET last_used_at = ? WHERE id = ? AND revoked_at IS NULL")
    .bind(new Date().toISOString(), row.tokenId)
    .run();
  if (!usage.success) {
    throw new McpHttpError(503, -32603, "AUTH_STORE_UNAVAILABLE", "MCP is temporarily unavailable.");
  }

  return {
    tokenId: row.tokenId,
    tokenHash,
    email: row.staffEmail,
    displayName: row.displayName,
    role: row.role.trim().toLowerCase(),
    capabilities,
  };
}

