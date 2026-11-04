import { hashMcpToken } from "./security";
import { McpHttpError, type McpConfig, type McpIdentity } from "./types";

const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{15,127}$/;

export type McpMutationEnvelope<TInput> = {
  identity: McpIdentity;
  toolName: string;
  idempotencyKey: string;
  requestHash: string;
  input: TInput;
};

export type McpMutationResult<T> = {
  value: T;
  auditEventId: number;
  replayed: boolean;
};

/**
 * The adapter must commit the business mutation, redacted audit event, and
 * mcp_idempotency_keys completion record in one D1 atomic batch/transaction.
 * No non-transactional fallback is permitted.
 */
export interface McpTransactionalMutationAdapter<TInput, TOutput> {
  executeAtomically(envelope: McpMutationEnvelope<TInput>): Promise<McpMutationResult<TOutput>>;
}

function stableJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
  return `{${Object.entries(value as Record<string, unknown>)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, item]) => `${JSON.stringify(key)}:${stableJson(item)}`)
    .join(",")}}`;
}

/**
 * Safe mutation foundation. This function deliberately has no built-in raw-SQL
 * executor: writes stay disabled until a canonical command adapter can provide
 * atomic state transition + idempotency + audit semantics.
 */
export async function runIdempotentMcpMutation<TInput, TOutput>(options: {
  config: McpConfig;
  identity: McpIdentity;
  toolName: string;
  idempotencyKey: string;
  input: TInput;
  adapter: McpTransactionalMutationAdapter<TInput, TOutput>;
}): Promise<McpMutationResult<TOutput>> {
  const { config, identity, toolName, idempotencyKey, input, adapter } = options;
  if (!IDEMPOTENCY_KEY_PATTERN.test(idempotencyKey)) {
    throw new McpHttpError(400, -32602, "INVALID_IDEMPOTENCY_KEY", "Idempotency key is invalid.");
  }
  if (!/^[a-z][a-z0-9_]{2,119}$/.test(toolName)) {
    throw new McpHttpError(400, -32602, "INVALID_TOOL_NAME", "Mutation tool name is invalid.");
  }
  const requestHash = await hashMcpToken(
    stableJson(input),
    config.tokenPepper,
    `idempotency:${config.resourceUrl.toString()}:${toolName}`,
  );
  return adapter.executeAtomically({ identity, toolName, idempotencyKey, requestHash, input });
}

