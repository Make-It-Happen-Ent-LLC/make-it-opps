"use client";
import { useState } from "react";
import { useEveAgent } from "eve/react";

// Eve dashboard agent panel (eve 1.31.0). Rendered only when
// DJYS_EVE_ENABLED=true; talks to /eve/v1/* mounted by withEve.
// Publish is approval-gated (agent/tools/publish_spec.ts approval: always()),
// so open tool interactions render option buttons that answer via
// agent.respond() — without this the human in the dashboard cannot publish.
type PageInfo = {
  slug: string;
  title: string;
  route: string;
  version?: number;
};
function review(slug: string, version: number) {
  return (
    <a
      target="_blank"
      rel="noopener"
      href={
        "/dashboard?spec=" + encodeURIComponent(slug) + "&review=" + version
      }
    >
      Review {slug} · v{version} ↗
    </a>
  );
}
export function EveChatPanel({ pages }: { pages: PageInfo[] }) {
  const [slug, choose] = useState("home");
  const page = pages.find((p) => p.slug === slug);
  const agent = useEveAgent();
  const [input, setInput] = useState("");
  const busy = agent.status === "busy";
  const answer = (interactionId: string, optionId: string) =>
    void agent.respond([{ interactionId, optionId }]);
  return (
    <section className="panel" aria-label="Eve dashboard agent">
      <p className="eyebrow">Site editor / Eve</p>
      <h1>
        What’s <em>changing?</em>
      </h1>
      <div className="context">
        <label>
          Editing{" "}
          <select value={slug} onChange={(e) => choose(e.target.value)}>
            {pages.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.route}
              </option>
            ))}
          </select>
        </label>
        {page?.version && review(slug, page.version)}
      </div>
      <div className="ideas">
        {Object.entries({
          "Change a photo": "Show me library photos matching ",
          "Edit copy": "Change the headline to ",
          "Move a section": "Move the gallery above ",
          "Add a package": "Add a package called ",
          "Write a post": "Draft a new blog post about ",
        }).map(([name, prompt]) => (
          <button key={name} type="button" onClick={() => setInput(prompt)}>
            {name}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {agent.messages.map((m) => (
          <article key={m.id}>
            <header>{m.role === "user" ? "You" : "Eve"}</header>
            {m.parts.map((p, i) => {
              if (p.type === "text") return <p key={p.id ?? i}>{p.text}</p>;
              if (p.type === "tool") {
                const ix = p.interaction;
                const out = p.output as
                  | {
                      slug?: string;
                      draftVersion?: number;
                      photos?: { key: string; url: string }[];
                    }
                  | undefined;
                return (
                  <div key={p.callId} className="note">
                    {p.state === "completed" &&
                      out?.slug &&
                      out.draftVersion &&
                      review(out.slug, out.draftVersion)}
                    {p.state === "completed" && out?.photos?.length ? (
                      <div className="gallery">
                        {out.photos.map(({ key: src, url }) => (
                          <button
                            key={src}
                            type="button"
                            onClick={() => setInput("Use " + src + " for ")}
                          >
                            <img
                              loading="lazy"
                              src={url}
                              alt={src.split("/").pop()}
                            />
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {p.state === "failed" && (
                      <p role="alert">
                        Eve couldn’t complete this step. Please try again.
                      </p>
                    )}
                    {ix && ix.status === "open" ? (
                      <div>
                        <p>{ix.request.title ?? ix.request.prompt}</p>
                        {(ix.request.options ?? []).map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => answer(ix.interactionId, o.id)}
                          >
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
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => answer(p.interactionId, o.id)}
                      >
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
      {agent.error ? (
        <p className="note">Eve couldn’t connect. Please retry.</p>
      ) : null}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const text = input.trim();
          if (text && !busy) {
            setInput("");
            void agent.send("Selected page: " + slug + "\n" + text);
          }
        }}
      >
        <textarea
          aria-label="Message Eve"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Describe the change you want…"
          disabled={busy}
        />
        <button type="submit" disabled={busy}>
          {busy ? "Working…" : "Send to Eve"}
        </button>
      </form>
      <p className="note">
        Changes stay in a draft until you approve publication.
      </p>
    </section>
  );
}
