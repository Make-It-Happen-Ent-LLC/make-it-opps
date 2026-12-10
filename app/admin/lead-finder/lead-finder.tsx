"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, ExternalLink, Search, ShieldCheck, Sparkles } from "lucide-react";
import type { LeadSearchResult } from "@/lib/firecrawl-leads";
import styles from "./lead-finder.module.css";

const draftPlaceholder = "[After checking the source, add the verified event or request and a relevant next step.]";

export function LeadFinder() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<LeadSearchResult[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<LeadSearchResult | null>(null);
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (selected && !window.confirm("Start a new search and discard this draft?")) return;
    setLoading(true); setError(""); setSearched(false); setResults([]); setSelected(null);
    try {
      const response = await fetch("/api/admin/lead-finder", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const payload = await response.json() as { results?: LeadSearchResult[]; error?: string };
      if (!response.ok) throw new Error(payload.error || "Search failed.");
      setResults(payload.results ?? []); setSearched(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Search failed.");
    } finally { setLoading(false); }
  }

  function prepare(result: LeadSearchResult) {
    if (selected && !window.confirm("Replace the current draft?")) return;
    setSelected(result); setEmail(""); setSubject("Entertainment for your upcoming events");
    setBody(`Hello,\n\nI came across ${result.title} and wanted to introduce DJ YS / Make It Happen Entertainment.\n\n${draftPlaceholder}\n\nBest,\nDJ YS / Make It Happen Entertainment`);
  }

  const mailto = `mailto:${encodeURIComponent(email.trim())}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  return <div className={styles.workspace}>
    <form onSubmit={search} className={styles.searchPanel}>
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>01 / Discover</p><h2>Find your next opportunity</h2><p>Search by event type and location. We’ll look for public DJ request signals.</p></div><Search aria-hidden="true" /></div>
      <label htmlFor="business-search" className={styles.label}>Event type and location</label>
      <div className={styles.searchRow}>
        <input id="business-search" className={styles.input} value={query} onChange={(event) => setQuery(event.target.value)} required minLength={3} maxLength={160} placeholder="Wedding events in your target area" />
        <button className={styles.primaryButton} type="submit" disabled={loading}>{loading ? "Searching…" : "Find opportunities"} <ArrowRight aria-hidden="true" size={17} /></button>
      </div>
      <p className={styles.privacy}><ShieldCheck aria-hidden="true" size={16} /> Your search goes to Firecrawl. Keep client details, emails, and private information out.</p>
    </form>
    {error && <p className={styles.alert} role="alert">{error}</p>}
    <div className={styles.columns}>
      <section aria-label="Public search results" className={styles.results}>
        <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>02 / Review</p><h2>Opportunity signals</h2><p>Possible requests appear first. They are keyword matches, not confirmed demand.</p></div>{searched && <span className={styles.count}>{results.length} results</span>}</div>
        {loading ? <p role="status" className={styles.empty}>Searching public sources…</p> : searched && results.length === 0 ? <p role="status" className={styles.empty}>No public results found. Try another search.</p> : !searched ? <div className={styles.empty}><Sparkles aria-hidden="true" size={23} /><strong>Start with a focused search</strong><span>Your results and their source evidence will appear here.</span></div> : <div className={styles.resultList}>
          {results.map((result, index) => <article key={`${result.url}-${index}`} className={styles.result}>
            <div className={styles.resultTop}><span className={result.signal === "possible_request" ? styles.signal : styles.unconfirmed}>{result.signal === "possible_request" ? "Possible request" : "Demand unconfirmed"}</span><span className={styles.resultNumber}>{String(index + 1).padStart(2, "0")}</span></div>
            <h3>{result.title}</h3>
            <p className={styles.snippet}>{result.description || "No description available. Open the source to review."}</p>
            <div className={styles.resultActions}><a href={result.url} target="_blank" rel="noopener noreferrer">View source <ExternalLink aria-hidden="true" size={14} /></a><button type="button" onClick={() => prepare(result)}>Prepare draft <ArrowRight aria-hidden="true" size={15} /></button></div>
          </article>)}
        </div>}
        <p className={styles.reviewNote}>Verify the source, date, location, availability, and contact preference. Results aren’t saved as leads.</p>
      </section>
      <section aria-label="Review email draft" className={styles.draft}>
        <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>03 / Connect</p><h2>Thoughtful outreach</h2><p>A personal introduction, always reviewed by you.</p></div></div>
        {selected ? <div className={styles.draftForm}>
          <p className={styles.selected}>Drafting for <strong>{selected.title}</strong></p>
          <label className={styles.label}>Recipient <input className={styles.input} type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Verified business email" /></label>
          <label className={styles.label}>Subject <input className={styles.input} value={subject} onChange={(event) => setSubject(event.target.value)} /></label>
          <label className={styles.label}>Message <textarea className={styles.input} rows={10} value={body} onChange={(event) => setBody(event.target.value)} /></label>
          {validEmail && subject.trim() && body.trim() && !body.includes(draftPlaceholder) ? <a className={styles.primaryButton} href={mailto}>Open in mail app <ArrowRight aria-hidden="true" size={17} /></a> : <p className={styles.hint}>Enter a valid recipient and subject, and replace the bracketed prompt with a verified reason for reaching out.</p>}
          <p className={styles.hint}>Opening your mail app does not send the message.</p>
        </div> : <div className={styles.empty}><ShieldCheck aria-hidden="true" size={23} /><strong>You’re in control</strong><span>Review a source, then choose “Prepare draft” to write an introduction here.</span></div>}
      </section>
    </div>
  </div>;
}
