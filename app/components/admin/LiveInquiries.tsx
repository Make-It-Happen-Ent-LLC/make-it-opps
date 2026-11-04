"use client";

import Link from "next/link";
import { createRealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { LiveInquiryRow } from "@/lib/neon-realtime";

type QueryPayload = { sealedQuery: SealedLiveQuery<LiveInquiryRow>; url: string };

async function fetchQuery(): Promise<QueryPayload> {
  const response = await fetch("/api/admin/live-inquiries", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { accept: "application/json" },
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => ({})) as { error?: string };
    throw new Error(failure.error ?? "Live inquiries are not available.");
  }
  return await response.json() as QueryPayload;
}

function Rows({ query }: { query: SealedLiveQuery<LiveInquiryRow> }) {
  const renew = useCallback(async () => (await fetchQuery()).sealedQuery, []);
  const live = useLiveQuery(query, { refreshQuery: renew });
  const ordered = useMemo(() => [...(live.data ?? [])].sort((a, b) => b.id - a.id), [live.data]);
  return (
    <section aria-live="polite">
      <p>Connection: <strong>{live.status}</strong>{live.status === "error" ? " — reconnect or refresh this page." : ""}</p>
      {live.data === undefined ? <p>Connecting to live inquiries…</p> : ordered.length === 0 ? <p>No inquiries yet.</p> : (
        <table>
          <thead><tr><th scope="col">Inquiry</th><th scope="col">Event type</th><th scope="col">Stage</th><th scope="col">Priority</th><th scope="col">Event date</th></tr></thead>
          <tbody>{ordered.map(item => <tr key={item.id}>
            <td>#{item.id}</td><td>{item.event_type}</td><td>{item.stage}</td>
            <td>{item.priority}</td><td>{item.event_date ?? "Not specified"}</td>
          </tr>)}</tbody>
        </table>
      )}
      <p>Changes from saved inquiries appear automatically. This view is read-only.</p>
    </section>
  );
}

function Connected({ payload }: { payload: QueryPayload }) {
  const client = useMemo(() => createRealtimeClient({ url: payload.url }), [payload.url]);
  useEffect(() => () => { client.close(); }, [client]);
  return <RealtimeProvider client={client}><Rows query={payload.sealedQuery}/></RealtimeProvider>;
}

export function LiveInquiries() {
  const [payload, setPayload] = useState<QueryPayload | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void fetchQuery().then(value => { if (active) setPayload(value); })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : "Live inquiries unavailable."); });
    return () => { active = false; };
  }, []);
  return (
    <main style={{ maxWidth: 920, margin: "0 auto", padding: "40px 20px" }}>
      <p><Link href="/admin">Back to Command Center</Link></p>
      <h1>DJ YS — Live inquiries</h1>
      <p>Authenticated, read-only live SQL feed for authorized sales staff.</p>
      {error ? <p role="alert">{error}</p> : payload ? <Connected payload={payload}/> : <p>Loading live connection…</p>}
    </main>
  );
}
