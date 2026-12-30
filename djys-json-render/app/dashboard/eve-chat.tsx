"use client";
import { useState } from "react";
import { useEveAgent } from "eve/react";

// Eve dashboard agent panel (eve 1.31.0). Rendered only when
// DJYS_EVE_ENABLED=true; talks to /eve/v1/* mounted by withEve.
export function EveChatPanel() {
  const agent = useEveAgent();
  const [input, setInput] = useState("");
  const busy = agent.status === "busy";
  return (
    <section className="panel" aria-label="Eve dashboard agent">
      <h2>Eve agent</h2>
      <p className="note">eve 1.31.0 · typed spec tools · publish needs approval</p>
      <div>
        {agent.messages.map((m) => (
          <article key={m.id}>
            <header>{m.role}</header>
            {m.parts.map((p, i) =>
              p.type === "text" ? <p key={p.id ?? i}>{p.text}</p> : null,
            )}
          </article>
        ))}
      </div>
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
