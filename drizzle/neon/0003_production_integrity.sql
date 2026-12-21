-- Existing 0001/0002 tables are installed by their now-registered historical migrations.
-- Never auto-delete or merge duplicate provider references or orphaned rows; invalid data blocks this migration.
CREATE TABLE "conversion_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"path" text NOT NULL,
	"data_json" text DEFAULT '{}' NOT NULL,
	"created_at" text DEFAULT to_char((now() AT TIME ZONE 'UTC'), 'YYYY-MM-DD HH24:MI:SS') NOT NULL
);
--> statement-breakpoint
CREATE INDEX "conversion_created_idx" ON "conversion_events" USING btree ("created_at");
--> statement-breakpoint
ALTER TABLE "events" ADD CONSTRAINT "events_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "contracts_external_id_unique" ON "contracts" USING btree ("external_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "payments_stripe_session_unique" ON "payment_schedules" USING btree ("stripe_session_id");
