-- Durable ownership records for Eve session routes and approval continuations.
-- Principal is a verified server-side channel identity, never input from the model.
CREATE TABLE IF NOT EXISTS "eve_session_owners" (
  "session_id" text PRIMARY KEY NOT NULL,
  "channel" text NOT NULL,
  "principal_id" text NOT NULL,
  "created_at" text DEFAULT to_char((now() AT TIME ZONE 'UTC'), 'YYYY-MM-DD HH24:MI:SS') NOT NULL,
  CONSTRAINT "eve_session_channel_valid" CHECK ("channel" IN ('customer', 'operations'))
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "eve_session_owners_principal_idx"
  ON "eve_session_owners" ("channel", "principal_id");
