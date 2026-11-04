import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sortAndFilterInquiries, DEFAULT_INQUIRY_SORT } from "../lib/inquiry-records.ts";

const rows = [
  { id: 14, event_type: "Wedding", stage: "qualified", priority: "normal", event_date: null, created_at: "2026-11-02" },
  { id: 21, event_type: "Sports & Arena", stage: "new", priority: "high", event_date: "2026-12-20", created_at: "2026-11-03" },
  { id: 8, event_type: "Corporate", stage: "planning", priority: "low", event_date: "2026-12-01", created_at: "2026-11-01" },
  { id: 33, event_type: "Wedding", stage: "new", priority: "high", event_date: "2026-12-10", created_at: "2026-11-04" },
];

test("newest-first is the default and does not mutate the incoming realtime rows", () => {
  const snapshot = rows.map((row) => row.id);
  const result = sortAndFilterInquiries(rows, "", DEFAULT_INQUIRY_SORT);
  assert.deepEqual(result.map((row) => row.id), [33, 21, 14, 8]);
  assert.deepEqual(rows.map((row) => row.id), snapshot);
});

test("event dates are sortable and missing dates stay last in either direction", () => {
  assert.deepEqual(
    sortAndFilterInquiries(rows, "", { key: "event_date", direction: "asc" }).map((row) => row.id),
    [8, 33, 21, 14],
  );
  assert.deepEqual(
    sortAndFilterInquiries(rows, "", { key: "event_date", direction: "desc" }).map((row) => row.id),
    [21, 33, 8, 14],
  );
});

test("priority sort orders operational urgency rather than alphabetical labels", () => {
  assert.deepEqual(
    sortAndFilterInquiries(rows, "", { key: "priority", direction: "desc" }).map((row) => row.id),
    [33, 21, 14, 8],
  );
});

test("search finds case-insensitive event labels, stages, priority and exact lead ids", () => {
  assert.deepEqual(sortAndFilterInquiries(rows, " WEDDING ", DEFAULT_INQUIRY_SORT).map((r) => r.id), [33,14]);
  assert.deepEqual(sortAndFilterInquiries(rows, "qualified", DEFAULT_INQUIRY_SORT).map((r) => r.id), [14]);
  assert.deepEqual(sortAndFilterInquiries(rows, "#21", DEFAULT_INQUIRY_SORT).map((r) => r.id), [21]);
  assert.deepEqual(sortAndFilterInquiries(rows, "HIGH", DEFAULT_INQUIRY_SORT).map((r) => r.id), [33,21]);
  assert.deepEqual(sortAndFilterInquiries(rows, "nonexistent", DEFAULT_INQUIRY_SORT), []);
});

test("the adapted 21st.dev table binds live records and has keyboard accessible sorting and selection", () => {
  const component = readFileSync(new URL("../app/components/admin/InquiryRecordsTable.tsx", import.meta.url), "utf8");
  const parent = readFileSync(new URL("../app/components/admin/LiveInquiries.tsx", import.meta.url), "utf8");
  assert.match(component, /@theshanelevine\/components\/records-table/);
  assert.match(component, /aria-sort/);
  assert.match(component, /type="checkbox"/);
  assert.match(component, /aria-label="Select all visible inquiries"/);
  assert.match(component, /overflow-x-auto/);
  assert.match(component, /onClick=\{.*copySelected/);
  assert.match(parent, /<InquiryRecordsTable/);
  assert.doesNotMatch(component, /INITIAL_ROWS|aurora-scoops|example\.com/);
  assert.doesNotMatch(component, /fetch\(|createRealtimeClient/);
});
