"use client";

import { type FormEvent, useCallback, useRef, useState } from "react";
import { useEveAgent } from "eve/react";
import { openInteractions } from "eve/events";
import { ArrowUp, Check, ShieldCheck, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type Channel = "customer" | "operations";

export function EveChatPanel({ channel }: { channel: Channel }) {
  const [draft, setDraft] = useState("");
  const [uiError, setUiError] = useState("");
  const [answering, setAnswering] = useState(false);
  const authCache = useRef<{ token: string; expiresAt: number; pending: Promise<void> | null }>({
    token: "", expiresAt: 0, pending: null,
  });
  const headers = useCallback(async () => {
    const cache = authCache.current;
    if (Date.now() >= cache.expiresAt) {
      if (!cache.pending) {
        cache.pending = (async () => {
          const path = channel === "operations"
            ? "/api/eve/operations-token" : "/api/eve/customer-token";
          const response = await fetch(path, {
            method: "POST", credentials: "same-origin", cache: "no-store",
          });
          const result = await response.json().catch(() => ({})) as { token?: string; error?: string };
          if (!response.ok || !result.token) {
            throw new Error(result.error ?? "Unable to authenticate Eve.");
          }
          cache.token = result.token;
          cache.expiresAt = Date.now() + 8 * 60 * 1000;
        })().finally(() => { cache.pending = null; });
      }
      await cache.pending;
    }
    return { authorization: `Bearer ${cache.token}` };
  }, [channel]);

  const eve = useEveAgent({ agent: channel, headers });
  const approvals = openInteractions(eve.view, { kind: "approval" });
  const running = eve.status !== "idle";
  const send = async (message: string) => {
    const content = message.trim();
    if (!content || running) return;
    setUiError("");
    setDraft("");
    try {
      await eve.send(content);
    } catch (cause) {
      setUiError(cause instanceof Error ? cause.message : "Eve could not send this message.");
      setDraft(content);
    }
  };

  const answer = async (interactionId: string, optionId: "approve" | "deny") => {
    if (answering) return;
    setAnswering(true);
    setUiError("");
    try { await eve.respond([{ interactionId, optionId }]); }
    catch (cause) {
      setUiError(cause instanceof Error ? cause.message : "Approval response could not be submitted.");
    } finally {
      setAnswering(false);
    }
  };

  const name = channel === "operations" ? "Eve · Back office" : "Eve · Concierge";
  return (
    <Card className="djys-eve-panel gap-0 overflow-hidden border-border bg-card py-0 shadow-lg">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />{name}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {channel === "operations"
              ? "Verified staff tools · logged actions · human approval for proposals"
              : "Service information · date inquiries · confirmed intake only"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { eve.newSession(); setUiError(""); }}
          className="min-h-10 border-primary/30">New conversation</Button>
      </header>

      <div className="djys-eve-messages min-h-[360px] max-h-[65svh] space-y-4 overflow-y-auto p-5" role="log"
        aria-label="Eve conversation">
        {eve.messages.length === 0 && (
          <div className="space-y-3 py-8">
            <p className="text-2xl font-semibold tracking-tight">
              {channel === "operations" ? "What should I handle?" : "How can I help with your event?"}
            </p>
            <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
              {channel === "operations"
                ? "Ask Eve to review live leads, create a follow-up task, or prepare an approved proposal draft."
                : "Ask about service options, your preferred date, or starting an event inquiry. Bookings require staff confirmation."}
            </p>
          </div>
        )}
        {eve.messages.map((message) => {
          const parts = message.parts.filter((part) => part.type === "text");
          if (!parts.length) return null;
          return (
            <div key={message.id} className={message.role === "user" ? "ml-auto max-w-[88%]" : "mr-auto max-w-[92%]"}>
              <div className={message.role === "user"
                ? "rounded-2xl rounded-br-sm border border-primary/20 bg-primary/10 p-4"
                : "rounded-2xl rounded-bl-sm border border-border bg-background/60 p-4"}>
                <span className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {message.role === "user" ? "You" : "Eve"}
                </span>
                {parts.map((part, index) =>
                  <p key={part.id ?? index} className="whitespace-pre-wrap break-words text-sm leading-7">{part.text}</p>)}
              </div>
            </div>
          );
        })}
        {running && <p className="text-xs text-muted-foreground" role="status">Eve is working…</p>}
        {approvals.map((request) => (
          <section key={request.interactionId} className="space-y-3 rounded-xl border border-primary/40 bg-primary/5 p-4"
            aria-label="Review action before execution">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Approval required
            </p>
            <p className="text-sm text-foreground">{request.request.prompt}</p>
            <p className="text-xs text-muted-foreground">The action will not execute until approved.</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" disabled={answering}
                onClick={() => void answer(request.interactionId, "approve")}>
                <Check className="size-4" aria-hidden="true" />Approve
              </Button>
              <Button type="button" size="sm" variant="outline" disabled={answering}
                onClick={() => void answer(request.interactionId, "deny")}>
                <X className="size-4" aria-hidden="true" />Decline
              </Button>
            </div>
          </section>
        ))}
        {(eve.error || uiError) && (
          <p className="rounded-lg border border-destructive/40 p-3 text-sm text-destructive" role="alert">
            {uiError || eve.error?.message}
          </p>
        )}
      </div>

      <form className="flex flex-col gap-3 border-t border-border p-4 sm:p-5"
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          void send(draft);
        }}>
        <label className="sr-only" htmlFor={`eve-prompt-${channel}`}>Message Eve</label>
        <Textarea id={`eve-prompt-${channel}`} rows={3} maxLength={3000} value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={channel === "operations"
            ? "Review today's highest-priority leads and create follow-ups…"
            : "I'm planning an event and want to know what's possible…"}
          className="min-h-[90px] resize-y border-border bg-background/70 text-sm"/>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {channel === "operations" ? "Neon-backed · capability-checked" : "AI assistant · No automatic reservations"}
          </p>
          <Button type="submit" disabled={!draft.trim() || running}
            className="min-h-11 gap-2">Send <ArrowUp className="size-4" aria-hidden="true" /></Button>
        </div>
      </form>
    </Card>
  );
}
