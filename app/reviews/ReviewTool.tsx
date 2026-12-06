"use client";

import { useMemo, useState } from "react";
import { REVIEW_URL, reviewTextMessage } from "../lib/reviewMessages";

type Client = { name: string; email: string; phone: string };

const EMAIL_RE = /[^\s,;<>]+@[^\s,;<>]+\.[^\s,;<>]+/;

/** Reads lines like "Maria Lopez, maria@example.com" or "Maria Lopez 646-555-1234". */
function parse(text: string): Client[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const email = line.match(EMAIL_RE)?.[0] ?? "";
      let rest = email ? line.replace(email, " ") : line;
      const phoneMatch = rest.match(/\+?1?[\s.(-]*\d{3}[\s.)-]*\d{3}[\s.-]*\d{4}/);
      let phone = "";
      if (phoneMatch) {
        const digits = phoneMatch[0].replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
        if (digits.length === 10) phone = `+1${digits}`;
        rest = rest.replace(phoneMatch[0], " ");
      }
      const name = rest.replace(/[,;\t<>]+/g, " ").replace(/\s+/g, " ").trim();
      return { name, email, phone };
    })
    .filter((c) => c.email || c.phone);
}

function smsLink(phone: string, body: string): string {
  // "?&body=" opens with the text filled in on both iPhone and Android.
  return `sms:${phone}?&body=${encodeURIComponent(body)}`;
}

function formatPhone(phone: string): string {
  const d = phone.slice(2);
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

const inputClass =
  "w-full rounded-lg border border-black/15 bg-white px-4 py-3 text-sm text-black placeholder:text-black/35 focus:border-black/50 focus:outline-none";

export default function ReviewTool() {
  const [password, setPassword] = useState("");
  const [list, setList] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [texted, setTexted] = useState<Set<string>>(new Set());

  const clients = useMemo(() => parse(list), [list]);
  const withEmail = clients.filter((c) => c.email);
  const phoneOnly = clients.filter((c) => !c.email && c.phone);

  if (!REVIEW_URL) {
    return (
      <p className="mt-8 rounded-lg border border-black/10 bg-white p-5 text-sm text-black/60">
        This page turns on once the Google review link is added.
      </p>
    );
  }

  async function sendEmails() {
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/review-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          clients: withEmail.map(({ name, email }) => ({ name, email })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      const results: { email: string; sent: boolean }[] = data.results ?? [];
      const failed = results.filter((r) => !r.sent).map((r) => r.email);
      setMessage(
        failed.length
          ? `Sent ${results.length - failed.length}. These didn't go through: ${failed.join(", ")}`
          : `Sent ${results.length} review request${results.length === 1 ? "" : "s"}.`,
      );
      setStatus("done");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <div className="mt-8 space-y-5">
      <div>
        <label className="mb-1 block text-xs text-black/60" htmlFor="rv-list">
          Clients, one per line
        </label>
        <textarea
          id="rv-list"
          rows={8}
          value={list}
          onChange={(e) => {
            setList(e.target.value);
            setStatus("idle");
            setMessage("");
          }}
          placeholder={"Maria Lopez, maria@example.com\nJames Carter, 646-555-1234"}
          className={`${inputClass} resize-y font-mono`}
        />
        {list.trim() && (
          <p className="mt-2 text-xs text-black/50">
            {withEmail.length} by email, {phoneOnly.length} by text
          </p>
        )}
      </div>

      {withEmail.length > 0 && (
        <div className="rounded-xl border border-black/10 bg-white p-5">
          <div className="text-sm font-medium text-black">Email {withEmail.length} client{withEmail.length === 1 ? "" : "s"}</div>
          <label className="mt-3 block text-xs text-black/60" htmlFor="rv-password">
            Password
          </label>
          <input
            id="rv-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className={`${inputClass} mt-1`}
          />
          <button
            type="button"
            onClick={sendEmails}
            disabled={status === "sending" || !password}
            className="mt-3 w-full rounded-lg bg-black px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-black/80 disabled:opacity-40"
          >
            {status === "sending" ? "Sending..." : "Send review emails"}
          </button>
          {message && (
            <p className={`mt-3 text-sm ${status === "error" ? "text-red-700" : "text-black/70"}`} role="status">
              {message}
            </p>
          )}
        </div>
      )}

      {phoneOnly.length > 0 && (
        <div className="rounded-xl border border-black/10 bg-white p-5">
          <div className="text-sm font-medium text-black">Text from your phone</div>
          <p className="mt-1 text-xs text-black/50">Tap one, hit send in Messages, then come back for the next.</p>
          <ul className="mt-4 space-y-2">
            {phoneOnly.map((c) => (
              <li key={c.phone}>
                <a
                  href={smsLink(c.phone, reviewTextMessage(c.name, REVIEW_URL))}
                  onClick={() => setTexted((prev) => new Set(prev).add(c.phone))}
                  className={`flex items-center justify-between rounded-lg border px-4 py-3 text-sm transition-colors ${
                    texted.has(c.phone)
                      ? "border-black/10 bg-neutral-50 text-black/40"
                      : "border-black/20 text-black hover:bg-black hover:text-white"
                  }`}
                >
                  <span>{c.name || formatPhone(c.phone)}</span>
                  <span className="text-xs">{texted.has(c.phone) ? "Opened" : `Text ${formatPhone(c.phone)}`}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
