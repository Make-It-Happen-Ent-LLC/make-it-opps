-- Required before deploying retry-aware protected commands.
-- Never delete or merge audit rows to force this migration to pass.
-- If creation fails, inspect duplicate actor_email/action/submissionKey groups
-- with scripts/command-retry-preflight.sql and resolve with the owner first.
CREATE UNIQUE INDEX IF NOT EXISTS audit_command_retry_unique
ON audit_events (
  actor_email,
  action,
  CASE WHEN json_valid(data_json) THEN json_extract(data_json, '$.submissionKey') END
)
WHERE CASE WHEN json_valid(data_json) THEN json_type(data_json, '$.submissionKey') = 'text' ELSE 0 END;
