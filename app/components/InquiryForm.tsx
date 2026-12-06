"use client";

import { useState } from "react";
import { track } from "../lib/track";

const SOURCES = [
  "A friend, family member or past client",
  "Another lawyer",
  "Google search",
  "Avvo or Justia",
  "Other",
];

const inputClass =
  "w-full rounded-lg border border-black/15 bg-white px-4 py-3 text-sm text-black placeholder:text-black/35 focus:border-black/50 focus:outline-none";

type Status = "idle" | "sending" | "sent" | "error";

export default function InquiryForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || "Something went wrong. Please call (646) 241-9800.");
      track("form_submit", { source: String(data.source || "Not answered") });
      setStatus("sent");
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please call (646) 241-9800.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-lg border border-black/10 bg-neutral-50 p-6 text-center" role="status">
        <div className="font-serif text-2xl text-black">Thank you.</div>
        <p className="mt-2 text-sm text-black/60">
          We received your message and will get back to you within 1 business day.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 text-left" noValidate>
      <label className="sr-only" htmlFor="inq-name">Name</label>
      <input id="inq-name" name="name" required placeholder="Your name" autoComplete="name" className={inputClass} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="sr-only" htmlFor="inq-phone">Phone</label>
        <input id="inq-phone" name="phone" type="tel" placeholder="Phone" autoComplete="tel" className={inputClass} />
        <label className="sr-only" htmlFor="inq-email">Email</label>
        <input id="inq-email" name="email" type="email" placeholder="Email" autoComplete="email" className={inputClass} />
      </div>

      <label className="sr-only" htmlFor="inq-message">What happened?</label>
      <textarea
        id="inq-message"
        name="message"
        required
        rows={4}
        placeholder="Briefly, what happened?"
        className={`${inputClass} resize-y`}
      />

      <label className="block text-xs text-black/60" htmlFor="inq-source">
        How did you hear about us?
      </label>
      <select id="inq-source" name="source" defaultValue="" className={inputClass}>
        <option value="" disabled>Choose one</option>
        {SOURCES.map((source) => (
          <option key={source} value={source}>{source}</option>
        ))}
      </select>

      {/* Hidden from people; catches bots. */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {status === "error" && (
        <p className="text-sm text-red-700" role="alert">{error}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="w-full rounded-lg border border-black bg-white px-6 py-4 text-base font-medium text-black transition-colors hover:bg-black hover:text-white disabled:opacity-50"
      >
        {status === "sending" ? "Sending..." : "Send message"}
      </button>

      <p className="text-xs leading-relaxed text-black/45">
        Sending this form does not create an attorney-client relationship. Please don&apos;t include
        confidential details; we&apos;ll discuss your situation by phone.
      </p>
    </form>
  );
}
