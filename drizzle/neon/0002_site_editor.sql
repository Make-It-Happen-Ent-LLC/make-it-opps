CREATE TABLE IF NOT EXISTS "site_editor_documents" (
  "key" text PRIMARY KEY NOT NULL,
  "version" integer NOT NULL CHECK ("version" > 0),
  "draft_json" text NOT NULL,
  "published_json" text,
  "published_at" text,
  "updated_at" text DEFAULT to_char((now() AT TIME ZONE 'UTC'), 'YYYY-MM-DD HH24:MI:SS') NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "site_editor_history" (
  "id" serial PRIMARY KEY NOT NULL,
  "key" text NOT NULL REFERENCES "site_editor_documents"("key"),
  "version" integer NOT NULL CHECK ("version" > 0),
  "action" text NOT NULL CHECK ("action" IN ('save','publish','unpublish')),
  "actor_subject" text NOT NULL,
  "draft_json" text NOT NULL,
  "published_json" text,
  "created_at" text DEFAULT to_char((now() AT TIME ZONE 'UTC'), 'YYYY-MM-DD HH24:MI:SS') NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "site_editor_history_version_unique" ON "site_editor_history" ("key", "version");
