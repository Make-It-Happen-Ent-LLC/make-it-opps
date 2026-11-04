import type { LiveInquiryRow } from "./neon-realtime";

export type InquirySortKey = "id" | "event_type" | "stage" | "priority" | "event_date";
export type InquirySort = { key: InquirySortKey; direction: "asc" | "desc" };
export const DEFAULT_INQUIRY_SORT: InquirySort = { key: "id", direction: "desc" };

const PRIORITY_RANK: Record<string, number> = {
  urgent: 4,
  high: 3,
  normal: 2,
  low: 1,
};

function compareInquiries(a: LiveInquiryRow, b: LiveInquiryRow, sort: InquirySort): number {
  const direction = sort.direction === "asc" ? 1 : -1;
  switch (sort.key) {
    case "id":
      return (a.id - b.id) * direction;
    case "priority": {
      const left = PRIORITY_RANK[a.priority.toLowerCase()] ?? 0;
      const right = PRIORITY_RANK[b.priority.toLowerCase()] ?? 0;
      return ((left - right) * direction) || (b.id - a.id);
    }
    case "event_date": {
      // The SQL column is ISO date text; never convert date-only values to local time.
      // Unscheduled events should remain last for both ascending and descending sorts.
      if (!a.event_date && !b.event_date) return b.id - a.id;
      if (!a.event_date) return 1;
      if (!b.event_date) return -1;
      return a.event_date.localeCompare(b.event_date) * direction || b.id - a.id;
    }
    default: {
      const left = a[sort.key].toLowerCase();
      const right = b[sort.key].toLowerCase();
      return left.localeCompare(right) * direction || b.id - a.id;
    }
  }
}

export function sortAndFilterInquiries(
  rows: readonly LiveInquiryRow[],
  search: string,
  sort: InquirySort = DEFAULT_INQUIRY_SORT,
): LiveInquiryRow[] {
  const needle = search.trim().toLowerCase().replace(/^#/, "");
  return rows
    .filter((row) => !needle || [
      String(row.id),
      row.event_type,
      row.stage,
      row.priority,
      row.event_date ?? "",
    ].some((value) => value.toLowerCase().includes(needle)))
    .sort((a, b) => compareInquiries(a, b, sort));
}
