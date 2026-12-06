"use client";

import { useEffect, useMemo, useState } from "react";
import { REVIEW_URL, reviewTextMessage } from "../lib/reviewMessages";

type Client = { name: string; email: string; phone: string };

const EMAIL_RE = /[^\s,;<>"]+@[^\s,;<>"]+\.[^\s,;<>"]+/;
const PHONE_RE = /\+?1?[\s.(-]*\d{3}[\s.)-]*\d{3}[\s.-]*\d{4}/;
const BATCH_SIZE = 50; // the server accepts at most 50 per request
// The list is kept on this device only, so a reload or closed tab doesn't lose it.
// It shrinks to the people not yet contacted after each send.
const DRAFT_KEY = "massimi-review-draft";
const TEXTED_KEY = "massimi-review-texted";

function load(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function save(key: string, value: string) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // Private mode or storage blocked: the page still works, it just won't remember.
  }
}

function toLine(c: Client): string {
  return [c.name, c.email || c.phone].filter(Boolean).join(", ");
}

function toPhone(text: string): string {
  const match = text.match(PHONE_RE);
  if (!match) return "";
  const digits = match[0].replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return digits.length === 10 ? `+1${digits}` : "";
}

/** Splits one CSV line, keeping commas that sit inside quotes. */
function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if ((ch === "," || ch === ";") && !quoted) {
      cells.push(cell);
      cell = "";
    } else cell += ch;
  }
  cells.push(cell);
  return cells;
}

/** "Lopez, Maria" -> "Maria Lopez". */
function tidyName(name: string): string {
  const clean = name.replace(/\s+/g, " ").trim();
  const parts = clean.split(/\s*,\s*/);
  return parts.length === 2 && parts[0] && parts[1] ? `${parts[1]} ${parts[0]}` : clean.replace(/,/g, " ");
}

/**
 * Reads rows pasted from Excel/Google Sheets (tab-separated), CSV, or typed
 * lines like "Maria Lopez, maria@example.com". Column order doesn't matter:
 * each cell is recognised as an email, a phone number, or part of the name.
 * Header rows and rows with no email or phone are skipped.
 */
function parse(text: string): { clients: Client[]; skipped: number } {
  const seen = new Set<string>();
  const clients: Client[] = [];
  let skipped = 0;

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    const cells = (line.includes("\t") ? line.split("\t") : splitCsvLine(line)).map((c) => c.trim());

    let email = "";
    let phone = "";
    const nameParts: string[] = [];
    for (const cell of cells) {
      if (!cell) continue;
      const foundEmail = cell.match(EMAIL_RE)?.[0];
      if (foundEmail && !email) {
        email = foundEmail.toLowerCase();
        continue;
      }
      const foundPhone = toPhone(cell);
      if (foundPhone && !phone && cell.replace(/[\d\s().+-]/g, "").length <= 3) {
        phone = foundPhone;
        continue;
      }
      // Name cells: letters only. Take the first one, plus the next if it's a single word (first + last columns).
      if (/[a-z]/i.test(cell) && !/\d/.test(cell) && nameParts.length < 2) {
        if (nameParts.length === 0 || (nameParts[0].split(" ").length === 1 && !cell.includes(" "))) {
          nameParts.push(cell);
        }
      }
    }

    if (!email && !phone) {
      skipped++;
      continue;
    }
    const key = email || phone;
    if (seen.has(key)) continue;
    seen.add(key);
    clients.push({ name: tidyName(nameParts.join(" ")), email, phone });
  }
  return { clients, skipped };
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
  "w-full rounded-lg border border-black/15 bg-white px-4 py-3 text-sm text-black placeholder:text-black/50 focus:border-black/50 focus:outline-none";

export default function ReviewTool() {
  const [password, setPassword] = useState("");
  const [list, setList] = useState("");
  const [fileNote, setFileNote] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [texted, setTexted] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setList(load(DRAFT_KEY));
    setTexted(new Set(load(TEXTED_KEY).split("\n").filter(Boolean)));
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) save(DRAFT_KEY, list);
  }, [list, loaded]);
  useEffect(() => {
    if (loaded) save(TEXTED_KEY, [...texted].join("\n"));
  }, [texted, loaded]);

  const { clients, skipped } = useMemo(() => parse(list), [list]);
  const withEmail = clients.filter((c) => c.email);
  const phoneOnly = clients.filter((c) => !c.email && c.phone);

  if (!REVIEW_URL) {
    return (
      <p className="mt-8 rounded-lg border border-black/15 bg-white p-5 text-sm text-black/70">
        This page turns on once the Google review link is added.
      </p>
    );
  }

  function resetResult() {
    setStatus("idle");
    setMessage("");
  }

  function clearAll() {
    if (!window.confirm("Clear the list on this device?")) return;
    setList("");
    setTexted(new Set());
    resetResult();
  }

  /** Keep only the people who still need a request: failed emails plus phone-only rows. */
  function keepRemaining(failed: string[]) {
    const failedSet = new Set(failed);
    const remaining = clients.filter((c) => (c.email ? failedSet.has(c.email) : true));
    setList(remaining.map(toLine).join("\n"));
  }

  async function loadFile(file: File) {
    resetResult();
    if (/\.(xlsx?|numbers)$/i.test(file.name)) {
      setFileNote(
        "That's an Excel file. Open it, select the rows with names and emails, copy, and paste them in the box above. Or save it as CSV and upload that.",
      );
      return;
    }
    setFileNote("");
    setList(await file.text());
  }

  async function sendEmails() {
    setStatus("sending");
    setMessage("");
    const failed: string[] = [];
    let sent = 0;
    try {
      for (let i = 0; i < withEmail.length; i += BATCH_SIZE) {
        const batch = withEmail.slice(i, i + BATCH_SIZE);
        setMessage(`Sending ${Math.min(i + BATCH_SIZE, withEmail.length)} of ${withEmail.length}...`);
        const res = await fetch("/api/review-request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, clients: batch.map(({ name, email }) => ({ name, email })) }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          // Stop here; everything not yet sent goes on the "not sent" list.
          failed.push(...withEmail.slice(i).map((c) => c.email));
          throw new Error(data.error || "Something went wrong.");
        }
        for (const r of (data.results ?? []) as { email: string; sent: boolean }[]) {
          if (r.sent) sent++;
          else failed.push(r.email);
        }
      }
      keepRemaining(failed);
      setMessage(
        failed.length
          ? `Sent ${sent}. ${failed.length} didn't go through and are still in the list above. The email service allows about 100 a day, so send those tomorrow.`
          : `Sent ${sent} review request${sent === 1 ? "" : "s"}.${phoneOnly.length ? " The list now shows only the ones to text." : ""}`,
      );
      setStatus("done");
    } catch (err) {
      keepRemaining(failed);
      setMessage(`${sent ? `Sent ${sent}. ` : ""}${err instanceof Error ? err.message : "Something went wrong."}`);
      setStatus("error");
    }
  }

  return (
    <div className="mt-8 space-y-5">
      <div>
        <label className="mb-1 block text-xs text-black/70" htmlFor="rv-list">
          Paste your client list
        </label>
        <textarea
          id="rv-list"
          rows={8}
          value={list}
          onChange={(e) => {
            setList(e.target.value);
            setFileNote("");
            resetResult();
          }}
          placeholder={"Maria Lopez, maria@example.com\nJames Carter, 646-555-1234"}
          className={`${inputClass} resize-y font-mono`}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-black/60">
          <span>
            {list.trim()
              ? `${withEmail.length} by email, ${phoneOnly.length} by text${skipped ? `, ${skipped} rows skipped (no email or phone)` : ""}`
              : "Copy rows from Excel or Google Sheets and paste here. Column order doesn't matter."}
          </span>
          <span className="flex gap-4">
          {list.trim() && (
            <button type="button" onClick={clearAll} className="underline underline-offset-2 hover:text-black">
              Clear
            </button>
          )}
          <label className="cursor-pointer underline underline-offset-2 hover:text-black">
            Or upload a CSV file
            <input
              type="file"
              accept=".csv,.txt,.xlsx,.xls,text/csv,text/plain"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) loadFile(file);
                e.target.value = "";
              }}
            />
          </label>
          </span>
        </div>
        {fileNote && <p className="mt-2 text-xs text-black/80">{fileNote}</p>}
      </div>

      {clients.length > 0 && (
        <details className="rounded-xl border border-black/15 bg-white p-5 text-sm">
          <summary className="cursor-pointer font-medium text-black">
            Check the list ({clients.length} {clients.length === 1 ? "person" : "people"})
          </summary>
          <ul className="mt-3 max-h-64 space-y-1 overflow-y-auto text-black/80">
            {clients.map((c) => (
              <li key={c.email || c.phone} className="flex justify-between gap-4">
                <span>{c.name || <em className="text-black/55">no name: email will say &ldquo;Hi,&rdquo;</em>}</span>
                <span className="truncate text-black/60">{c.email || formatPhone(c.phone)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {withEmail.length > 0 && (
        <div className="rounded-xl border border-black/15 bg-white p-5">
          <div className="text-sm font-medium text-black">Email {withEmail.length} client{withEmail.length === 1 ? "" : "s"}</div>
          <label className="mt-3 block text-xs text-black/70" htmlFor="rv-password">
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
            <p className={`mt-3 text-sm ${status === "error" ? "text-red-700" : "text-black/80"}`} role="status">
              {message}
            </p>
          )}
        </div>
      )}

      {phoneOnly.length > 0 && (
        <div className="rounded-xl border border-black/15 bg-white p-5">
          <div className="text-sm font-medium text-black">Text from your phone</div>
          <p className="mt-1 text-xs text-black/60">Tap one, hit send in Messages, then come back for the next.</p>
          <ul className="mt-4 space-y-2">
            {phoneOnly.map((c) => (
              <li key={c.phone}>
                <a
                  href={smsLink(c.phone, reviewTextMessage(c.name, REVIEW_URL))}
                  onClick={() => setTexted((prev) => new Set(prev).add(c.phone))}
                  className={`flex items-center justify-between rounded-lg border px-4 py-3 text-sm transition-colors ${
                    texted.has(c.phone)
                      ? "border-black/15 bg-neutral-50 text-black/55"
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
