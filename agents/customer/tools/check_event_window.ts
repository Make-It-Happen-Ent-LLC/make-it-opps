import { defineTool } from "eve/tools";
import { z } from "zod";
import { eq, notInArray, and } from "drizzle-orm";
import { getNeonDb } from "../../../db/neon.ts";
import { bookings } from "../../../db/neon-schema.ts";
import { requireEveCustomer } from "../../../lib/eve-access.ts";

export default defineTool({
  description: "Review a requested DJ YS event date against saved bookings. Never promise an open date, and never disclose customer names or private booking details.",
  inputSchema: z.object({ date: z.iso.date() }),
  async execute({ date }, ctx) {
    requireEveCustomer(ctx);
    const reservations = await getNeonDb().select({ id: bookings.id }).from(bookings)
      .where(and(eq(bookings.eventDate, date), notInArray(bookings.status, ["canceled", "declined"])))
      .limit(1);
    return {
      date,
      recordedConflict: reservations.length > 0,
      availability: "Requires human confirmation",
      note: reservations.length
        ? "This date has a recorded DJ YS commitment. The team must review any new request."
        : "No conflicting booking appears in the current database, but other holds or calendars may exist. This is not a reservation.",
    };
  },
});
