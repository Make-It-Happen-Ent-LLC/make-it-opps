"use client";

import { useState } from "react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@ui-sdk/react/dialog";
import { MessageCircle, Sparkles, X, ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";

// Eve's chat runtime (and its zod schema bundle) is only fetched when the launcher is actually enabled.
const EveChatPanel = dynamic(() => import("./EveChatPanel").then((module) => module.EveChatPanel), { ssr: false });

type Channel = "customer" | "operations";

export function EveLauncherImpl({ channel, enabled }: { channel: Channel; enabled: boolean }) {
  const [open, setOpen] = useState(false);
  const isStaff = channel === "operations";
  const hidden = !enabled && !isStaff;
  if (hidden) return null;

  return (
    <div className={`djys-eve-launcher ${isStaff ? "djys-eve-launcher-staff" : ""}`}>
      <Dialog open={open} onOpenChange={setOpen} modal="trap-focus">
        <DialogTrigger type="button" className="djys-eve-trigger"
          aria-label={isStaff ? "Open Eve back-office assistant" : "Open Eve event concierge"}>
          <MessageCircle size={21} aria-hidden="true" />
          <span>{isStaff ? "Eve Ops" : "Ask Eve"}</span>
          {!enabled && <span className="djys-eve-trigger-soon">Preview</span>}
        </DialogTrigger>
        <DialogContent inline className="djys-eve-window">
          <div className="djys-eve-window-bar">
            <DialogTitle className="djys-eve-window-heading"><Sparkles size={17} aria-hidden="true" />
              <span>{isStaff ? "Eve / Back office" : "Eve / Event concierge"}</span>
              <span className="djys-eve-window-status">{enabled ? "AI assistant" : "Not live"}</span>
            </DialogTitle>
            <DialogClose type="button" aria-label="Close Eve assistant" className="djys-eve-window-close">
              <X size={18} aria-hidden="true" />
            </DialogClose>
          </div>
          <DialogDescription className="sr-only">
            {isStaff ? "Assistance for authorized DJ YS staff." : "Event planning help. An inquiry does not reserve a date."}
          </DialogDescription>
          {enabled && !isStaff && <Link href="/booking" className="djys-eve-direct-booking" onClick={() => setOpen(false)}>Use the booking form instead</Link>}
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
        </DialogContent>
      </Dialog>
    </div>
  );
}
