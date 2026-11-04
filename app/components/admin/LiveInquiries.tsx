"use client";

import Link from "next/link";
import { createRealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import {
  Activity, ArrowLeft, ArrowUpRight, Clock3, Inbox, ListFilter, Radio,
  Search, ShieldCheck, Sparkles, WifiOff,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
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

function StatCard({ label, value, caption, icon: Icon }: {
  label: string; value: string; caption: string; icon: typeof Inbox;
}) {
  return (
    <Card className="djys-workspace-stat gap-0 py-0">
      <div className="djys-workspace-stat-label">
        <span>{label}</span>
        <Icon className="size-5 text-primary/85" aria-hidden="true" />
      </div>
      <strong className="djys-workspace-stat-number">{value}</strong>
      <p className="djys-workspace-stat-foot">{caption}</p>
    </Card>
  );
}

function Rows({ query }: { query: SealedLiveQuery<LiveInquiryRow> }) {
  const renew = useCallback(async () => (await fetchQuery()).sealedQuery, []);
  const live = useLiveQuery(query, { refreshQuery: renew });
  const [filter, setFilter] = useState("");
  const ordered = useMemo(() => [...(live.data ?? [])].sort((a, b) => b.id - a.id), [live.data]);
  const visible = useMemo(() => {
    const term = filter.trim().toLowerCase();
    return term
      ? ordered.filter((row) => [String(row.id), row.event_type, row.stage, row.priority, row.event_date ?? ""]
          .some((value) => value.toLowerCase().includes(term)))
      : ordered;
  }, [ordered, filter]);

  const countsReady = live.data !== undefined;
  const metrics = [
    { label: "Recent inquiries", value: countsReady ? String(ordered.length) : "—", caption: "Latest 50 leads in view", icon: Inbox },
    { label: "New leads", value: countsReady ? String(ordered.filter((row) => row.stage === "new").length) : "—", caption: "Awaiting initial review", icon: Clock3 },
    { label: "High priority", value: countsReady ? String(ordered.filter((row) => row.priority === "high").length) : "—", caption: "Flagged for attention", icon: Activity },
  ];
  const statusLabel = {
    live: "Live connection", connecting: "Connecting", stale: "Reconnecting",
    error: "Connection interrupted", closed: "Disconnected",
  }[live.status] ?? "Connecting";

  return (
    <>
      <section className="djys-workspace-stats" aria-label="Inquiry summary">
        {metrics.map((metric) => <StatCard key={metric.label} {...metric} />)}
      </section>

      <Card className="djys-workspace-feed gap-0 py-0">
        <div className="djys-workspace-feed-head">
          <div>
            <h2 id="live-feed-heading">Incoming requests</h2>
            <p>Changes to saved leads appear here automatically.</p>
          </div>
          <Badge variant="outline" aria-live="polite" className="gap-2 px-3 py-1.5 text-xs text-foreground">
            <span className="djys-live-indicator" data-status={live.status} aria-hidden="true" />
            {statusLabel}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 px-5 py-4 sm:px-7">
          <label className="relative block w-full max-w-[350px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <span className="sr-only">Filter recent inquiries</span>
            <Input
              aria-label="Filter recent inquiries"
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Find an event, stage, or lead ID"
              className="h-11 border-border/70 bg-background/60 pl-10 text-sm placeholder:text-muted-foreground focus-visible:ring-primary/50"
            />
          </label>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <ListFilter className="size-4" aria-hidden="true" />
            {countsReady ? `${visible.length} of ${ordered.length} shown` : "Connecting to database"}
          </p>
        </div>

        {live.status === "error" ? (
          <div className="djys-workspace-empty" role="alert">
            <WifiOff className="mx-auto size-8 text-destructive" aria-hidden="true" />
            <strong>Live connection unavailable</strong>
            <p>Your current data may be out of date. Refresh to renew the subscription.</p>
            <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>Refresh connection</Button>
          </div>
        ) : !countsReady ? (
          <div className="space-y-3 p-6" role="status" aria-label="Loading live inquiries">
            <Skeleton className="h-12 w-full bg-muted" />
            <Skeleton className="h-12 w-full bg-muted/70" />
            <Skeleton className="h-12 w-full bg-muted/50" />
          </div>
        ) : visible.length === 0 ? (
          <div className="djys-workspace-empty">
            <Inbox className="mx-auto size-9 text-primary/80" aria-hidden="true" />
            <strong>{filter ? "No matching inquiries" : "The queue is clear"}</strong>
            <p>{filter ? "Try a different event type, stage, or lead ID." : "New requests will appear automatically once they are saved."}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="min-w-[650px]" aria-labelledby="live-feed-heading">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Lead</TableHead>
                  <TableHead scope="col">Event type</TableHead>
                  <TableHead scope="col">Stage</TableHead>
                  <TableHead scope="col">Priority</TableHead>
                  <TableHead scope="col">Event date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="djys-workspace-id">#{item.id}</TableCell>
                    <TableCell className="font-medium">{item.event_type}</TableCell>
                    <TableCell><Badge variant="secondary" className="capitalize">{item.stage.replaceAll("_", " ")}</Badge></TableCell>
                    <TableCell>
                      <Badge variant={item.priority === "high" ? "default" : "outline"} className="capitalize">
                        {item.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{item.event_date ?? "Not specified"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
        <div className="djys-workspace-footnote">
          <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
          Read-only feed · Authorized staff only · Most recent 50 records
        </div>
      </Card>
    </>
  );
}

function Connected({ payload }: { payload: QueryPayload }) {
  const client = useMemo(() => createRealtimeClient({ url: payload.url }), [payload.url]);
  useEffect(() => () => { client.close(); }, [client]);
  return <RealtimeProvider client={client}><Rows query={payload.sealedQuery} /></RealtimeProvider>;
}

export function LiveInquiries() {
  const [payload, setPayload] = useState<QueryPayload | null>(null);
  const [error, setError] = useState("");
  const connect = useCallback(() => {
    setError("");
    void fetchQuery()
      .then(setPayload)
      .catch((cause) => setError(cause instanceof Error ? cause.message : "Live inquiries unavailable."));
  }, []);
  useEffect(() => {
    let active = true;
    void fetchQuery()
      .then((value) => { if (active) setPayload(value); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Live inquiries unavailable."); });
    return () => { active = false; };
  }, []);

  return (
    <main className="djys-workspace">
      <div className="djys-workspace-shell">
        <header className="djys-workspace-nav">
          <Link href="/" className="djys-workspace-wordmark" aria-label="DJ YS home">
            <strong>DJ <span>YS</span></strong>
            <small>Operations</small>
          </Link>
          <Button asChild variant="outline" size="sm" className="h-10 border-border bg-transparent text-foreground hover:bg-accent hover:text-foreground">
            <Link href="/admin"><ArrowLeft className="size-4" aria-hidden="true" />Command Center</Link>
          </Button>
        </header>
        <section className="djys-workspace-hero" aria-labelledby="inquiries-title">
          <p className="djys-workspace-kicker"><Radio className="size-4" aria-hidden="true" /> DJ YS / Real-time operations</p>
          <h1 id="inquiries-title" className="djys-workspace-title">
            Every new lead.<br /><span className="text-primary">In real time.</span>
          </h1>
          <p className="djys-workspace-lead">
            A focused view of incoming events and requests, synchronized with the database as records change.
            Built for a faster first response and clear follow-through.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Badge variant="outline" className="gap-2 border-primary/30 px-3 py-1.5 text-primary">
              <Sparkles className="size-3.5" aria-hidden="true" /> Neon Realtime beta
            </Badge>
            <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4" aria-hidden="true" /> Protected workspace
            </span>
          </div>
        </section>

        {error ? (
          <Card className="gap-4 border-destructive/40 bg-card p-6" role="alert">
            <h2 className="text-xl font-semibold">Unable to open the live feed</h2>
            <p className="text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" className="w-fit" onClick={connect}>Try again <ArrowUpRight className="size-4" aria-hidden="true" /></Button>
          </Card>
        ) : payload ? (
          <Connected payload={payload} />
        ) : (
          <div role="status" className="djys-workspace-stats">
            {[1,2,3].map((n) => <Card key={n} className="djys-workspace-stat gap-3">
              <Skeleton className="h-4 w-32 bg-muted" />
              <Skeleton className="h-12 w-16 bg-muted" />
              <Skeleton className="h-3 w-28 bg-muted/60" />
            </Card>)}
          </div>
        )}
        <footer className="djys-workspace-footer">DJ YS · Make It Happen Entertainment · Private operating workspace</footer>
      </div>
    </main>
  );
}
