"use client";

import { ArrowDown, Check, ClipboardCopy } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { LiveInquiryRow } from "@/lib/neon-realtime";
import type { InquirySort, InquirySortKey } from "@/lib/inquiry-records";

/**
 * Adapted for DJ YS from the 21st.dev "Records Table" component by theshanelevine.
 * Source: https://mcp.21st.dev/@theshanelevine/components/records-table
 * Keep the original attribution when modifying this component.
 *
 * This is presentation only. The authorized parent supplies the sealed, read-only
 * Neon feed. No demo records, remote scripts, or external data requests are used.
 */
function SortHeader({ column, children, sort, onSort }: {
    column: InquirySortKey;
    children: ReactNode;
    sort: InquirySort;
    onSort: (column: InquirySortKey) => void;
  }) {
    const active = sort.key === column;
    return (
      <th
        scope="col"
        aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
        className="djys-records-heading"
      >
        <button
          type="button"
          className="djys-records-sort"
          onClick={() => onSort(column)}
          aria-label={`Sort by ${String(children)}`}
        >
          <span>{children}</span>
          <ArrowDown aria-hidden="true" className={`size-3.5 ${active ? "text-primary" : "opacity-40"} ${active && sort.direction === "asc" ? "rotate-180" : ""}`} />
        </button>
      </th>
    );
  }


export function InquiryRecordsTable({
  rows, sort, onSort,
}: {
  rows: readonly LiveInquiryRow[];
  sort: InquirySort;
  onSort: (column: InquirySortKey) => void;
}) {
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const [copyStatus, setCopyStatus] = useState("");
  const selectedVisible = useMemo(() => rows.filter((row) => selected.has(row.id)), [rows, selected]);
  const allSelected = rows.length > 0 && selectedVisible.length === rows.length;
  const partlySelected = selectedVisible.length > 0 && !allSelected;

  function toggleRow(id: number) {
    setCopyStatus("");
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllVisible() {
    setCopyStatus("");
    setSelected((current) => {
      const next = new Set(current);
      if (allSelected) rows.forEach((row) => next.delete(row.id));
      else rows.forEach((row) => next.add(row.id));
      return next;
    });
  }

  async function copySelected() {
    if (selectedVisible.length === 0) return;
    try {
      await navigator.clipboard.writeText(selectedVisible.map((row) => String(row.id)).join(", "));
      setCopyStatus(`Copied ${selectedVisible.length} lead ID${selectedVisible.length === 1 ? "" : "s"}.`);
    } catch {
      setCopyStatus("Unable to copy IDs. Check browser clipboard permission.");
    }
  }

  return (
    <section className="djys-records-shell" aria-label="Recent inquiry records">
      <div className="djys-records-toolbar">
        <p className="text-xs text-muted-foreground">
          {selectedVisible.length > 0
            ? `${selectedVisible.length} selected from visible leads`
            : "Select rows to copy their internal lead IDs"}
        </p>
        {selectedVisible.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={copySelected}
            className="min-h-10 gap-2 border-primary/40 bg-primary/5 text-foreground hover:bg-primary/15"
          >
            <ClipboardCopy aria-hidden="true" className="size-3.5" />
            Copy {selectedVisible.length} ID{selectedVisible.length === 1 ? "" : "s"}
          </Button>
        )}
      </div>
      <div className="djys-records-scroll overflow-x-auto" tabIndex={0} role="region" aria-label="Inquiries table, scroll horizontally for all fields">
        <table className="djys-records-table" aria-describedby="live-feed-heading">
          <caption className="sr-only">Most recent 50 lead records, ordered and filtered without modifying the database.</caption>
          <thead>
            <tr>
              <th className="djys-records-sticky djys-records-select-heading" scope="col" aria-sort={sort.key === "id" ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
                <label className="djys-records-select-all">
                  <input
                    type="checkbox"
                    className="djys-records-checkbox"
                    checked={allSelected}
                    aria-checked={partlySelected ? "mixed" : allSelected}
                    aria-label="Select all visible inquiries"
                    onChange={toggleAllVisible}
                  />
                  <span className="sr-only">Select visible inquiries</span>
                </label>
                <button
                  type="button"
                  className="djys-records-sort"
                  onClick={() => onSort("id")}
                  aria-label="Sort by lead ID"
                >
                  Lead
                  <ArrowDown aria-hidden="true" className={`size-3.5 ${sort.key === "id" && sort.direction === "asc" ? "rotate-180" : ""}`} />
                </button>
              </th>
              <SortHeader column="event_type" sort={sort} onSort={onSort}>Event type</SortHeader>
              <SortHeader column="stage" sort={sort} onSort={onSort}>Stage</SortHeader>
              <SortHeader column="priority" sort={sort} onSort={onSort}>Priority</SortHeader>
              <SortHeader column="event_date" sort={sort} onSort={onSort}>Event date</SortHeader>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => {
              const checked = selected.has(item.id);
              return (
                <tr className="djys-records-row" data-selected={checked} key={item.id}>
                  <td className="djys-records-sticky">
                    <label className="djys-records-lead">
                      <input
                        type="checkbox"
                        className="djys-records-checkbox"
                        checked={checked}
                        aria-label={`Select inquiry #${item.id}`}
                        onChange={() => toggleRow(item.id)}
                      />
                      <span className="djys-records-lead-id">#{item.id}</span>
                    </label>
                  </td>
                  <td className="djys-records-event">{item.event_type}</td>
                  <td>
                    <Badge variant="secondary" className="djys-records-stage capitalize" data-stage={item.stage}>
                      <span className="djys-records-tag-dot" aria-hidden="true" />
                      {item.stage.replaceAll("_", " ")}
                    </Badge>
                  </td>
                  <td>
                    <Badge
                      variant={item.priority.toLowerCase() === "high" || item.priority.toLowerCase() === "urgent" ? "default" : "outline"}
                      className="djys-records-priority capitalize"
                      data-priority={item.priority.toLowerCase()}
                    >
                      {item.priority}
                    </Badge>
                  </td>
                  <td className="djys-records-date">{item.event_date ?? "Not specified"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="djys-records-footer">
        <span><Check aria-hidden="true" className="size-3.5" /> {rows.length} visible records</span>
        <span role="status" aria-live="polite">{copyStatus}</span>
      </div>
    </section>
  );
}
