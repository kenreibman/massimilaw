"use client";

import { useEffect, useState } from "react";
import { CASE_TYPES } from "../lib/caseTypes";

type Partner = { name?: string; firm?: string; phone?: string };
type Status = "idle" | "sending" | "sent" | "error";

const PASSWORD_KEY = "massimi-private-password";
const inputClass =
  "w-full rounded-lg border border-black/15 bg-white px-4 py-3 text-base text-black placeholder:text-black/50 focus:border-black/50 focus:outline-none";

function loadPassword(): string {
  try {
    return localStorage.getItem(PASSWORD_KEY) ?? "";
  } catch {
    return "";
  }
}

function savePassword(value: string) {
  try {
    localStorage.setItem(PASSWORD_KEY, value);
  } catch {
    // Storage blocked: she'll just type it each time.
  }
}

export default function PassForm() {
  const [caseType, setCaseType] = useState("");
  const [password, setPassword] = useState("");
  const [remembered, setRemembered] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [partner, setPartner] = useState<Partner | null>(null);

  useEffect(() => {
    const saved = loadPassword();
    if (saved) {
      setPassword(saved);
      setRemembered(true);
    }
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const entries = Object.fromEntries(new FormData(form).entries());
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/pass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          caseType,
          callerName: entries.callerName,
          callerPhone: entries.callerPhone,
          note: entries.note,
          consent: entries.consent === "on",
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setRemembered(false);
        setPassword("");
      }
      if (!res.ok) throw new Error(result.error || "Couldn't send it. Try again in a minute.");
      savePassword(password);
      setRemembered(true);
      setPartner(result.partner ?? {});
      setStatus("sent");
      form.reset();
      setCaseType("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send it. Try again in a minute.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="mt-8 rounded-xl border border-black/15 bg-white p-6" role="status">
        <div className="text-sm text-black/60">Sent to</div>
        <div className="mt-1 font-serif text-2xl text-black">{partner?.name || "a partner lawyer"}</div>
        {partner?.firm && <div className="text-sm text-black/70">{partner.firm}</div>}
        {partner?.phone && (
          <p className="mt-4 text-sm text-black/80">
            Tell the caller to expect a call, or give them this number:{" "}
            <span className="font-medium text-black">{partner.phone}</span>
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setPartner(null);
          }}
          className="mt-6 w-full rounded-lg border border-black/20 px-6 py-3 text-base font-medium text-black"
        >
          Pass another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-black">What kind of case?</legend>
        <div className="grid grid-cols-2 gap-2">
          {CASE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={caseType === type}
              onClick={() => setCaseType(type)}
              className={`rounded-lg border px-3 py-3 text-sm transition-colors ${
                caseType === type ? "border-black bg-black text-white" : "border-black/20 bg-white text-black"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="sr-only" htmlFor="ps-name">Caller&apos;s name</label>
        <input id="ps-name" name="callerName" required placeholder="Caller's name" className={inputClass} />
      </div>
      <div>
        <label className="sr-only" htmlFor="ps-phone">Caller&apos;s phone</label>
        <input id="ps-phone" name="callerPhone" type="tel" required placeholder="Caller's phone" className={inputClass} />
      </div>
      <div>
        <label className="sr-only" htmlFor="ps-note">Note</label>
        <input id="ps-note" name="note" placeholder="One line about it (optional)" className={inputClass} />
      </div>

      <label className="flex items-start gap-3 text-sm text-black/80">
        <input type="checkbox" name="consent" required className="mt-1 h-5 w-5 accent-black" />
        <span>The caller said it&apos;s OK to share their number.</span>
      </label>

      {!remembered && (
        <div>
          <label className="mb-1 block text-xs text-black/70" htmlFor="ps-password">
            Password (remembered on this phone after the first send)
          </label>
          <input
            id="ps-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className={inputClass}
          />
        </div>
      )}

      {status === "error" && (
        <p className="text-sm text-red-700" role="alert">{error}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending" || !caseType || !password}
        className="w-full rounded-lg bg-black px-6 py-4 text-base font-medium text-white disabled:opacity-40"
      >
        {status === "sending" ? "Sending..." : "Send"}
      </button>
    </form>
  );
}
