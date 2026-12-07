"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Sparkles, X, ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import dynamic from 'next/dynamic';
const EveChatPanel = dynamic(() => import('./EveChatPanel').then(module => module.EveChatPanel), {
  ssr: false,
  loading: () => <p role="status">Loading your assistant…</p>,
});

type Channel = "customer" | "operations";

export function EveLauncher({ channel, enabled }: { channel: Channel; enabled: boolean }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isStaff = channel === "operations";
  const hidden = !enabled && !isStaff;
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [open]);

  if (hidden) return null;

  return (
    <div className={`djys-eve-launcher ${isStaff ? "djys-eve-launcher-staff" : ""}`}>
      {open && (
        <section role="dialog" aria-modal="false"
          aria-label={isStaff ? "Eve operations assistant" : "Eve customer booking assistant"}
          className="djys-eve-window">
          <div className="djys-eve-window-bar">
            <p><Sparkles size={17} aria-hidden="true" />
              <span>{isStaff ? "Eve / Back office" : "Eve / Event concierge"}</span>
              <span className="djys-eve-window-status">{enabled ? "Connected" : "Not live"}</span>
            </p>
            <button ref={closeRef} type="button" aria-label="Close Eve assistant"
              className="djys-eve-window-close" onClick={() => setOpen(false)}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          {enabled ? <EveChatPanel channel={channel} /> : (
            <div className="djys-eve-window-pending">
              <span className="djys-eve-window-seal"><ShieldCheck size={23} aria-hidden="true" /></span>
              <h2>{isStaff ? "Eve operations" : "Meet Eve."}</h2>
              <p>{isStaff
                ? "Live back-office agent execution is not yet available. The existing Command Center remains the working system for managing leads, tasks, and proposals."
                : "Eve's live AI chat is not yet available. You can still send your event details directly to the DJ YS team."}</p>
              <Link href={isStaff ? "/admin" : "/booking"} className="djys-eve-window-fallback"
                onClick={() => setOpen(false)}>
                {isStaff ? "Open Command Center" : "Booking inquiry"}
                <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <p className="djys-eve-window-note">
                {isStaff ? "Owner and staff authorization remains enforced." : "Sending an inquiry does not reserve a date."}
              </p>
            </div>
          )}
        </section>
      )}
      <button ref={triggerRef} type="button" className="djys-eve-trigger"
        aria-label={isStaff ? "Open Eve back-office assistant" : "Open Eve event concierge"}
        aria-expanded={open}
        onClick={() => setOpen(value => !value)}>
        {open ? <X size={20} aria-hidden="true" /> : <MessageCircle size={21} aria-hidden="true" />}
        <span>{isStaff ? "Eve Ops" : "Ask Eve"}</span>
        {!enabled && <span className="djys-eve-trigger-soon">Preview</span>}
      </button>
    </div>
  );
}
