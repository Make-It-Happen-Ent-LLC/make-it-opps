"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function ChatPanel({ fallback }: { fallback: boolean }) {
  const [prompt, setPrompt] = useState("list specs");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function send() {
    setBusy(true);
    const res = await fetch("/api/agent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt }) });
    const data = await res.json();
    setOut(JSON.stringify(data, null, 2));
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="panel">
      <h2>Agent</h2>
      <p className="note">{fallback
        ? "Deterministic local fallback (no AI_GATEWAY_API_KEY present) — same typed tools, no model call. Try: list specs · add blog post <title> · set headline home to <text> · publish <slug>"
        : "ToolLoopAgent via AI Gateway (local preview key). Production DJ YS uses project OIDC."}</p>
      <label>Command<textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} /></label>
      <button onClick={send} disabled={busy}>{busy ? "Working…" : "Send"}</button>
      {out && <pre aria-live="polite">{out}</pre>}
    </div>
  );
}
