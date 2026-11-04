export const MCP_PROTOCOL_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
] as const;

export type McpProtocolVersion = (typeof MCP_PROTOCOL_VERSIONS)[number];

export type McpCapability =
  | "leads:read"
  | "calendar:read"
  | "bookings:read"
  | "tasks:read"
  | "planning:read"
  | "leads:write"
  | "bookings:write"
  | "tasks:write"
  | "planning:write"
  | "tokens:manage";

export type McpBindings = {
  DB?: D1Database;
  MCP_TOKEN_PEPPER?: string;
  MCP_RESOURCE_URL?: string;
  MCP_ALLOWED_ORIGINS?: string;
};

export type McpConfig = {
  db: D1Database;
  tokenPepper: string;
  resourceUrl: URL;
  allowedOrigins: ReadonlySet<string>;
};

export type McpIdentity = {
  tokenId: string;
  tokenHash: string;
  email: string;
  displayName: string;
  role: string;
  capabilities: ReadonlySet<McpCapability>;
};

export type JsonRpcId = string | number;

export type JsonRpcRequest = {
  jsonrpc: "2.0";
  id: JsonRpcId;
  method: string;
  params?: Record<string, unknown>;
};

export type JsonRpcNotification = {
  jsonrpc: "2.0";
  method: string;
  params?: Record<string, unknown>;
};

export class McpHttpError extends Error {
  readonly status: number;
  readonly rpcCode: number;
  readonly publicCode: string;
  readonly retryAfterSeconds?: number;

  constructor(
    status: number,
    rpcCode: number,
    publicCode: string,
    message: string,
    retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "McpHttpError";
    this.status = status;
    this.rpcCode = rpcCode;
    this.publicCode = publicCode;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class McpToolError extends Error {
  readonly publicCode: string;

  constructor(publicCode: string, message: string) {
    super(message);
    this.name = "McpToolError";
    this.publicCode = publicCode;
  }
}

