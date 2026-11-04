export type CalendarSyncEvent = {
  id: number;
  title: string;
  kind: string;
  startAt: string;
  endAt: string;
  timezone: string;
  location: string | null;
  status: string;
  notes: string | null;
};

export type CalendarSyncResult =
  | { status: "disabled" }
  | { status: "synced"; externalId?: string }
  | { status: "failed"; error: string };

export async function syncCalendarEvent(
  action: "create" | "update" | "delete",
  event: CalendarSyncEvent,
): Promise<CalendarSyncResult> {
  const endpoint = process.env.GOOGLE_CALENDAR_WEBHOOK_URL;
  if (!endpoint) return { status: "disabled" };

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(process.env.GOOGLE_CALENDAR_WEBHOOK_SECRET
          ? { authorization: `Bearer ${process.env.GOOGLE_CALENDAR_WEBHOOK_SECRET}` }
          : {}),
      },
      body: JSON.stringify({ action, event }),
    });
    if (!response.ok) {
      return { status: "failed", error: `Calendar webhook returned ${response.status}.` };
    }
    const payload = (await response.json().catch(() => ({}))) as { externalId?: string };
    return { status: "synced", externalId: payload.externalId };
  } catch (error) {
    return {
      status: "failed",
      error: error instanceof Error ? error.message : "Calendar synchronization failed.",
    };
  }
}
