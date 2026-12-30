"use client";
import { useState } from "react";
import { useEveAgent } from "eve/react";

// Eve dashboard agent panel (eve 1.31.0). Rendered only when
// DJYS_EVE_ENABLED=true; talks to /eve/v1/* mounted by withEve.
// Publish is approval-gated (agent/tools/publish_spec.ts approval: always()),
// so open tool interactions render option buttons that answer via
// agent.respond() — without this the human in the dashboard cannot publish.
export function EveChatPanel() {
  const agent = useEveAgent();
  const [input, setInput] = useState("");
  const busy = agent.status === "busy";
  const answer = (interactionId: string, optionId: string) =>
    void agent.respond([{ interactionId, optionId }]);
  return (
    <section className="panel" aria-label="Eve dashboard agent">
      <h2>Eve agent</h2>
      <p className="note">eve 1.31.0 · typed spec tools · publish needs approval</p>
      <div>
        {agent.messages.map((m) => (
          <article key={m.id}>
            <header>{m.role}</header>
            {m.parts.map((p, i) => {
              if (p.type === "text") return <p key={p.id ?? i}>{p.text}</p>;
              if (p.type === "tool") {
                const ix = p.interaction;
                return (
                  <div key={p.callId} className="note">
                    <p>
                      tool {p.name} · {p.state}
                      {p.state === "completed" && p.output !== undefined
                        ? ` · ${JSON.stringify(p.output)}`
                        : ""}
                      {p.state === "failed" && p.error ? ` · ${p.error.message}` : ""}
                    </p>
                    {ix && ix.status === "open" ? (
                      <div>
                        <p>{ix.request.title ?? ix.request.prompt}</p>
                        {(ix.request.options ?? []).map((o) => (
                          <button key={o.id} type="button"
                            onClick={() => answer(ix.interactionId, o.id)}>
                            {o.label}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              }
              if (p.type === "interaction" && p.status === "open") {
                return (
                  <div key={p.interactionId} className="note">
                    <p>{p.request.title ?? p.request.prompt}</p>
                    {(p.request.options ?? []).map((o) => (
                      <button key={o.id} type="button"
                        onClick={() => answer(p.interactionId, o.id)}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                );
              }
              return null;
            })}
          </article>
        ))}
      </div>
      {agent.error ? <p className="note">error: {agent.error.message}</p> : null}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const text = input.trim();
          if (text && !busy) { setInput(""); void agent.send(text); }
        }}
      >
        <input value={input} onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Eve to edit a spec…" disabled={busy} />
        <button type="submit" disabled={busy}>Send</button>
      </form>
    </section>
  );
}
