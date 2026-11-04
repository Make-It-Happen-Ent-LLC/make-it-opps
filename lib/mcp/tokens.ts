import { z } from "zod";
import { hasStaffCapability } from "../authorization";
import { capabilitiesForRole } from "./capabilities";
import { prepareMcpAuditEvent, type McpAuditActor } from "./audit";
import { hashMcpToken } from "./security";
import { McpHttpError, type McpConfig } from "./types";

const mintTokenInputSchema = z.object({
  staffEmail: z.string().trim().toLowerCase().email().max(200),
  label: z.string().trim().min(1).max(120),
  expiresAt: z.string().datetime({ offset: true }),
});

const tokenIdSchema = z.string().uuid();

type TokenListRow = {
  id: string;
  tokenHint: string;
  staffEmail: string;
  label: string;
  audience: string;
  createdBy: string;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
  lastUsedAt: string | null;
};

export type McpProvisioningActor = { email: string; role?: string; tokenId?: string };

async function requireTokenManager(
  config: McpConfig,
  identity: McpProvisioningActor,
): Promise<McpAuditActor> {
  const staff = await config.db
    .prepare("SELECT email, role, active FROM staff_members WHERE email = ? LIMIT 1")
    .bind(identity.email.trim().toLowerCase())
    .first<{ email: string; role: string; active: number }>();
  if (!staff || staff.active !== 1 || !hasStaffCapability(staff.role, "staff.manage")) {
    throw new McpHttpError(403, -32003, "CAPABILITY_FORBIDDEN", "Token management is not permitted.");
  }
  return { email: staff.email, role: staff.role, tokenId: identity.tokenId };
}

function randomTokenMaterial(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const base64 = btoa(String.fromCharCode(...bytes));
  return base64.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

/**
 * Owner-only provisioning primitive. The caller must expose the plaintext token once
 * over an authenticated private surface and must never persist or log it.
 */
export async function mintMcpAccessToken(
  config: McpConfig,
  actor: McpProvisioningActor,
  input: unknown,
): Promise<{ id: string; token: string; tokenHint: string; staffEmail: string; expiresAt: string }> {
  const auditActor = await requireTokenManager(config, actor);
  const parsed = mintTokenInputSchema.safeParse(input);
  if (!parsed.success) {
    throw new McpHttpError(400, -32602, "INVALID_TOKEN_REQUEST", "Token request is invalid.");
  }

  const expiresAtMs = Date.parse(parsed.data.expiresAt);
  const maximumExpiry = Date.now() + 366 * 24 * 60 * 60 * 1000;
  if (expiresAtMs <= Date.now() + 60_000 || expiresAtMs > maximumExpiry) {
    throw new McpHttpError(400, -32602, "INVALID_TOKEN_EXPIRY", "Token expiry is outside the permitted range.");
  }

  const staff = await config.db
    .prepare("SELECT email, active, role FROM staff_members WHERE email = ? LIMIT 1")
    .bind(parsed.data.staffEmail)
    .first<{ email: string; active: number; role: string }>();
  if (!staff || staff.active !== 1 || capabilitiesForRole(staff.role).size === 0) {
    throw new McpHttpError(400, -32602, "INVALID_TOKEN_SUBJECT", "Token subject is not eligible for MCP access.");
  }

  const id = crypto.randomUUID();
  const token = `djys_mcp_${randomTokenMaterial()}`;
  const tokenHint = `${token.slice(0, 18)}…`;
  const audience = config.resourceUrl.toString();
  const tokenHash = await hashMcpToken(token, config.tokenPepper, audience);
  const now = new Date().toISOString();
  const insertToken = config.db.prepare(
      `INSERT INTO mcp_access_tokens
       (id, token_hash, token_hint, audience, staff_email, label, created_by, created_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      id,
      tokenHash,
      tokenHint,
      audience,
      parsed.data.staffEmail,
      parsed.data.label,
      auditActor.email,
      now,
      parsed.data.expiresAt,
    );
  const insertAudit = prepareMcpAuditEvent(config.db, auditActor, "mcp.token.created", "mcp_token", id, {
    staffEmail: parsed.data.staffEmail,
    expiresAt: parsed.data.expiresAt,
  });
  const [tokenResult, auditResult] = await config.db.batch([insertToken, insertAudit]);
  if (!tokenResult.success || !auditResult.success) {
    throw new McpHttpError(503, -32603, "TOKEN_STORE_UNAVAILABLE", "Token could not be created.");
  }

  return { id, token, tokenHint, staffEmail: parsed.data.staffEmail, expiresAt: parsed.data.expiresAt };
}

export async function revokeMcpAccessToken(
  config: McpConfig,
  actor: McpProvisioningActor,
  tokenId: unknown,
): Promise<{ id: string; revokedAt: string }> {
  const auditActor = await requireTokenManager(config, actor);
  const parsed = tokenIdSchema.safeParse(tokenId);
  if (!parsed.success) {
    throw new McpHttpError(400, -32602, "INVALID_TOKEN_ID", "Token ID is invalid.");
  }
  const revokedAt = new Date().toISOString();
  const [result] = await config.db.batch<{ id: string }>([
    config.db.prepare("UPDATE mcp_access_tokens SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL RETURNING id").bind(revokedAt, parsed.data),
    prepareMcpAuditEvent(config.db, auditActor, "mcp.token.revoked", "mcp_token", parsed.data, {}, true),
  ]);
  if (!result.success || result.results.length !== 1) {
    throw new McpHttpError(404, -32004, "TOKEN_NOT_FOUND", "Token was not found or was already revoked.");
  }
  return { id: parsed.data, revokedAt };
}

export async function listMcpAccessTokens(
  config: McpConfig,
  actor: McpProvisioningActor,
): Promise<TokenListRow[]> {
  await requireTokenManager(config, actor);
  const result = await config.db
    .prepare(
      `SELECT id, token_hint AS tokenHint, staff_email AS staffEmail, label, audience,
              created_by AS createdBy, created_at AS createdAt, expires_at AS expiresAt,
              revoked_at AS revokedAt, last_used_at AS lastUsedAt
       FROM mcp_access_tokens
       ORDER BY created_at DESC
       LIMIT 200`,
    )
    .all<TokenListRow>();
  return result.results;
}
