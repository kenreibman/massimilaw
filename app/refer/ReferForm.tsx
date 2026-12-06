"use client";

import { useState } from "react";
import { track } from "../lib/track";

const inputClass =
  "w-full rounded-lg border border-black/15 bg-white px-4 py-3 text-sm text-black placeholder:text-black/35 focus:border-black/50 focus:outline-none";

type Status = "idle" | "sending" | "sent" | "error";

export default function ReferForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [clientFirst, setClientFirst] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const entries = Object.fromEntries(new FormData(form).entries());
    const data = { ...entries, consent: entries.consent === "on" };
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/refer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || "Something went wrong. Please call (646) 241-9800.");
      track("referral_submit");
      setClientFirst(String(entries.clientName || "").trim().split(/\s+/)[0]);
      setStatus("sent");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please call (646) 241-9800.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="py-6 text-center" role="status">
        <div className="font-serif text-3xl text-black">Thank you.</div>
        <p className="mt-3 text-sm text-black/60">
          Jessica will call {clientFirst || "your client"} within one business day. You&apos;ll get a confirmation by
          email now, and she&apos;ll let you know once they&apos;ve connected.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 text-sm text-black/60 underline underline-offset-2 hover:text-black"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <div className="text-sm font-medium text-black">Your client</div>
      <label className="sr-only" htmlFor="rf-client-name">Client name</label>
      <input id="rf-client-name" name="clientName" required placeholder="Client's name" className={inputClass} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="sr-only" htmlFor="rf-client-phone">Client phone</label>
        <input id="rf-client-phone" name="clientPhone" type="tel" placeholder="Client's phone" className={inputClass} />
        <label className="sr-only" htmlFor="rf-client-email">Client email</label>
        <input id="rf-client-email" name="clientEmail" type="email" placeholder="Client's email (optional)" className={inputClass} />
      </div>
      <label className="sr-only" htmlFor="rf-note">What happened</label>
      <textarea
        id="rf-note"
        name="note"
        rows={3}
        placeholder="A line or two about what happened (optional)"
        className={`${inputClass} resize-y`}
      />

      <div className="pt-3 text-sm font-medium text-black">You</div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="sr-only" htmlFor="rf-lawyer-name">Your name</label>
        <input id="rf-lawyer-name" name="lawyerName" required placeholder="Your name" autoComplete="name" className={inputClass} />
        <label className="sr-only" htmlFor="rf-lawyer-firm">Your firm</label>
        <input id="rf-lawyer-firm" name="lawyerFirm" placeholder="Firm" autoComplete="organization" className={inputClass} />
        <label className="sr-only" htmlFor="rf-lawyer-email">Your email</label>
        <input id="rf-lawyer-email" name="lawyerEmail" type="email" required placeholder="Your email" autoComplete="email" className={inputClass} />
        <label className="sr-only" htmlFor="rf-lawyer-phone">Your phone</label>
        <input id="rf-lawyer-phone" name="lawyerPhone" type="tel" placeholder="Your phone (optional)" autoComplete="tel" className={inputClass} />
      </div>

      <label className="flex items-start gap-3 pt-2 text-sm text-black/70">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-black" />
        <span>My client knows Jessica will contact them.</span>
      </label>

      {/* Hidden from people; catches bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {status === "error" && (
        <p className="text-sm text-red-700" role="alert">{error}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-lg bg-black px-6 py-4 text-base font-medium text-white transition-colors hover:bg-black/80 disabled:opacity-50"
      >
        {status === "sending" ? "Sending..." : "Send to Jessica"}
      </button>
    </form>
  );
}
