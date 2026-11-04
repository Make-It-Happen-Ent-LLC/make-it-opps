CREATE TABLE IF NOT EXISTS mcp_access_tokens (
  id TEXT PRIMARY KEY NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  token_hint TEXT NOT NULL,
  audience TEXT NOT NULL,
  staff_email TEXT NOT NULL REFERENCES staff_members(email) ON UPDATE CASCADE ON DELETE CASCADE,
  label TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES staff_members(email) ON UPDATE CASCADE ON DELETE RESTRICT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  last_used_at TEXT
);

CREATE INDEX IF NOT EXISTS mcp_access_tokens_staff_idx
  ON mcp_access_tokens(staff_email, revoked_at, expires_at);
CREATE INDEX IF NOT EXISTS mcp_access_tokens_expiry_idx
  ON mcp_access_tokens(expires_at, revoked_at);

CREATE TABLE IF NOT EXISTS mcp_rate_limits (
  subject_key TEXT NOT NULL,
  bucket TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (subject_key, bucket, window_start)
);

CREATE INDEX IF NOT EXISTS mcp_rate_limits_window_idx
  ON mcp_rate_limits(window_start);

CREATE TABLE IF NOT EXISTS mcp_idempotency_keys (
  token_id TEXT NOT NULL REFERENCES mcp_access_tokens(id) ON DELETE CASCADE,
  tool_name TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'completed')),
  response_json TEXT,
  audit_event_id INTEGER REFERENCES audit_events(id) ON DELETE SET NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (token_id, tool_name, idempotency_key)
);

CREATE INDEX IF NOT EXISTS mcp_idempotency_expiry_idx
  ON mcp_idempotency_keys(expires_at);

INSERT OR REPLACE INTO schema_version (key, value)
VALUES ('djys_mcp_security', '1.0.0');

