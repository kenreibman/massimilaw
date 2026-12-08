"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { track } from "../lib/track";

export type Values = Record<string, string>;

export type StepField = {
  name: string;
  label: string;
  type?: "text" | "tel" | "email" | "textarea";
  placeholder?: string;
  autoComplete?: string;
  /** Shows a * and blocks Next while empty. */
  required?: boolean;
  /** Message under the field when it's required and empty. */
  requiredMessage?: string;
};

/** A step-level problem; `fields` are outlined in red (for example "phone or email" missing). */
export type StepProblem = { message: string; fields: string[] };

export type Step = {
  /** Short id, sent to analytics as the step name. Never personal data. */
  id: string;
  question: string;
  hint?: string;
  fields?: StepField[];
  /** One tap answers the step. On any step but the last, it moves on by itself. */
  choices?: { name: string; options: readonly string[] };
  checkbox?: { name: string; label: string };
  optional?: boolean;
  /** Shown only when this returns true (for example a follow-up that depends on an earlier answer). */
  when?: (values: Values) => boolean;
  validate?: (values: Values) => string | StepProblem | null;
};

type Props = {
  steps: Step[];
  endpoint: string;
  /** Analytics prefix: sends <prefix>_start, <prefix>_step, <prefix>_submit, <prefix>_error. */
  eventPrefix: string;
  submitLabel: string;
  /** Hidden field name that only bots fill in. */
  honeypot: string;
  initialValues?: Values;
  /** Turns the answers into the request body. Defaults to the answers as they are. */
  toPayload?: (values: Values) => Record<string, unknown>;
  /** Sent with every event, for example where on the page the form is. Never personal data. */
  eventParams?: Record<string, string>;
  /** Non-personal details sent with the submit event (for example the topic). */
  submitParams?: (values: Values) => Record<string, string>;
  onSent?: (values: Values) => void;
  renderSent: (values: Values, reset: () => void) => React.ReactNode;
  footer?: React.ReactNode;
  fallbackError: string;
};

const inputBase =
  "w-full rounded-lg border bg-white px-4 py-3.5 text-base text-black placeholder:text-black/55 focus:outline-none focus:ring-2";
const inputOk = "border-black/50 focus:border-black focus:ring-black/10";
const inputBad = "border-red-600 bg-red-50/40 focus:border-red-600 focus:ring-red-600/20";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkEmail(value: string | undefined): boolean {
  return !value || EMAIL_RE.test(value.trim());
}

/** 10 to 15 digits, so "(646) 241-9800", "646.241.9800" and "+1 646 241 9800" all pass. */
export function checkPhone(value: string | undefined): boolean {
  if (!value?.trim()) return true;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

/** Field name -> message. An empty message outlines the field without its own line (the step message explains). */
type FieldErrors = Record<string, string>;

export default function StepForm({
  steps: allSteps,
  endpoint,
  eventPrefix,
  submitLabel,
  honeypot,
  initialValues = {},
  toPayload,
  eventParams = {},
  submitParams,
  onSent,
  renderSent,
  footer,
  fallbackError,
}: Props) {
  const [index, setIndex] = useState(0);
  const [values, setValues] = useState<Values>(initialValues);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [direction, setDirection] = useState(1);
  const started = useRef(false);
  const interacted = useRef(false);
  const stepRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const uid = useId();
  const fieldId = (name: string) => `sf-${uid}-${name}`;
  const stepErrorId = `sf-${uid}-step-error`;
  const send = (event: string, params: Record<string, string> = {}) =>
    track(`${eventPrefix}_${event}`, { ...eventParams, ...params });

  // Let saved details (for example a returning lawyer's own) fill in after load.
  const initialKey = JSON.stringify(initialValues);
  useEffect(() => {
    if (initialKey !== "{}") setValues((current) => ({ ...JSON.parse(initialKey), ...current }));
  }, [initialKey]);

  const visible = (v: Values) => allSteps.filter((s) => !s.when || s.when(v));
  const steps = visible(values);
  const step = steps[Math.min(index, steps.length - 1)];
  const isLast = index >= steps.length - 1;
  // Before a follow-up question has been triggered, count it anyway so "Step 1 of N" doesn't jump up a step later.
  const pendingFollowUp = index === 0 && allSteps.some((s) => s.when) && steps.every((s) => !s.when);
  const shownTotal = steps.length + (pendingFollowUp ? 1 : 0);
  const progress = Math.round(((index + (status === "sent" ? 1 : 0)) / shownTotal) * 100);

  // Move focus to the new question, but only once the person is using the form,
  // so the page never jumps to the form on load.
  useEffect(() => {
    if (!interacted.current) return;
    const first = stepRef.current?.querySelector<HTMLElement>("input:not([type=hidden]), textarea, button[data-choice]");
    first?.focus({ preventScroll: true });
  }, [index]);

  function markStarted() {
    interacted.current = true;
    if (started.current) return;
    started.current = true;
    send("start");
  }

  function set(name: string, value: string) {
    markStarted();
    setError("");
    // Typing in a field clears its own error, and any "one of these" outline shared with other fields.
    setFieldErrors((current) => {
      if (!(name in current) && !Object.values(current).includes("")) return current;
      const next: FieldErrors = {};
      for (const [k, v] of Object.entries(current)) if (k !== name && v !== "") next[k] = v;
      return next;
    });
    setValues((current) => ({ ...current, [name]: value }));
  }

  /** Field problems first (required, email, phone), then the step's own rule. */
  function problems(current: Values): { message: string; fields: FieldErrors } | null {
    const fields: FieldErrors = {};
    for (const f of step.fields ?? []) {
      const value = current[f.name]?.trim() ?? "";
      if (f.required && !value) fields[f.name] = f.requiredMessage ?? "This field is required.";
      else if (f.type === "email" && !checkEmail(value)) fields[f.name] = "Enter a valid email, like name@example.com.";
      else if (f.type === "tel" && !checkPhone(value)) fields[f.name] = "Enter a phone number with area code.";
    }
    // Show every problem on the step at once, not one per click.
    const rule = step.validate?.(current);
    let message = "";
    if (typeof rule === "string") message = rule;
    else if (rule) {
      message = rule.message;
      for (const name of rule.fields) if (!(name in fields)) fields[name] = "";
    }
    return message || Object.keys(fields).length ? { message, fields } : null;
  }

  function goTo(next: number, current: Values = values) {
    const target = visible(current)[next];
    if (!target) return;
    setDirection(next > index ? 1 : -1);
    setError("");
    setFieldErrors({});
    setIndex(next);
    if (next > index) send("step", { step: target.id, step_number: String(next + 1) });
  }

  async function submit(current: Values) {
    setStatus("sending");
    setError("");
    try {
      const body = toPayload ? toPayload(current) : current;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, [honeypot]: current[honeypot] ?? "" }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || fallbackError);
      send("submit", submitParams ? submitParams(current) : {});
      onSent?.(current);
      setStatus("sent");
    } catch (err) {
      send("error", { step: step.id });
      setError(err instanceof Error ? err.message : fallbackError);
      setStatus("idle");
    }
  }

  function next(current: Values = values) {
    interacted.current = true;
    const issue = problems(current);
    if (issue) {
      setError(issue.message);
      setFieldErrors(issue.fields);
      // Put the cursor in the first field that needs fixing.
      const first = Object.keys(issue.fields)[0];
      if (first) window.setTimeout(() => stepRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus(), 0);
      return;
    }
    if (isLast) void submit(current);
    else goTo(index + 1);
  }

  function choose(name: string, option: string) {
    markStarted();
    const updated = { ...values, [name]: option };
    setValues(updated);
    setError("");
    // Work out the next step from the new answer: it can change which steps follow.
    if (index < visible(updated).length - 1) window.setTimeout(() => goTo(index + 1, updated), 160);
  }

  function reset() {
    setValues(initialValues);
    setFieldErrors({});
    setIndex(0);
    setStatus("idle");
    started.current = false;
  }

  if (status === "sent") {
    return (
      <div role="status">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10">
          <div className="h-full w-full rounded-full bg-black" />
        </div>
        <div className="pt-8">{renderSent(values, reset)}</div>
      </div>
    );
  }

  const motionProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, x: 24 * direction },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -24 * direction },
        transition: { duration: 0.2 },
      };

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        next();
      }}
    >
      <div className="flex items-center justify-between text-sm text-black/70">
        <span aria-live="polite">
          Step {index + 1} of {shownTotal}
        </span>
        {index > 0 && (
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            className="inline-flex items-center gap-1 text-black/70 hover:text-black"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        )}
      </div>
      <div
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        aria-label="Form progress"
      >
        <div className="h-full rounded-full bg-black transition-all duration-300" style={{ width: `${Math.max(progress, 4)}%` }} />
      </div>

      <div className="relative mt-7 min-h-[15rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step.id} ref={stepRef} {...motionProps}>
            <h3 className="font-serif text-2xl leading-snug text-black md:text-[1.7rem]">
              {step.question}
              {step.optional && <span className="ml-2 align-middle text-sm font-sans text-black/60">(optional)</span>}
            </h3>
            {step.hint && <p className="mt-2 text-sm leading-relaxed text-black/70">{step.hint}</p>}

            <div className="mt-5 space-y-3">
              {step.choices && (
                <div className="grid gap-2" role="radiogroup" aria-label={step.question}>
                  {step.choices.options.map((option) => {
                    const selected = values[step.choices!.name] === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        data-choice
                        role="radio"
                        aria-checked={selected}
                        onClick={() => choose(step.choices!.name, option)}
                        className={`flex w-full items-center justify-between rounded-lg border px-4 py-3.5 text-left text-base transition-colors ${
                          selected
                            ? "border-black bg-black text-white"
                            : "border-black/50 bg-white text-black hover:border-black"
                        }`}
                      >
                        {option}
                        <ArrowRight className={`h-4 w-4 ${selected ? "text-white" : "text-black/50"}`} />
                      </button>
                    );
                  })}
                </div>
              )}

              {step.fields?.map((f) => {
                const bad = f.name in fieldErrors;
                const message = fieldErrors[f.name];
                const errorId = `${fieldId(f.name)}-error`;
                const common = {
                  id: fieldId(f.name),
                  name: f.name,
                  "data-field": f.name,
                  value: values[f.name] ?? "",
                  placeholder: f.placeholder,
                  required: f.required,
                  "aria-required": f.required || undefined,
                  "aria-invalid": bad || undefined,
                  "aria-describedby": message ? errorId : error && bad ? stepErrorId : undefined,
                };
                return (
                  <div key={f.name}>
                    <label htmlFor={fieldId(f.name)} className="mb-1.5 block text-sm font-medium text-black/80">
                      {f.label}
                      {f.required && (
                        <>
                          <span aria-hidden="true" className="ml-0.5 text-red-700">
                            *
                          </span>
                          <span className="sr-only"> (required)</span>
                        </>
                      )}
                    </label>
                    {f.type === "textarea" ? (
                      <textarea
                        {...common}
                        rows={4}
                        onChange={(e) => set(f.name, e.target.value)}
                        className={`${inputBase} ${bad ? inputBad : inputOk} resize-y`}
                      />
                    ) : (
                      <input
                        {...common}
                        type={f.type ?? "text"}
                        inputMode={f.type === "tel" ? "tel" : f.type === "email" ? "email" : undefined}
                        autoComplete={f.autoComplete}
                        onChange={(e) => set(f.name, e.target.value)}
                        className={`${inputBase} ${bad ? inputBad : inputOk}`}
                      />
                    )}
                    {message && (
                      <p id={errorId} className="mt-1.5 text-sm text-red-700">
                        {message}
                      </p>
                    )}
                  </div>
                );
              })}

              {step.fields?.some((f) => f.required) && step.fields.length > 1 && (
                <p className="text-xs text-black/60">
                  <span aria-hidden="true" className="text-red-700">*</span> Required
                </p>
              )}

              {step.checkbox && (
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 text-base text-black ${
                    error ? "border-red-600 bg-red-50/40" : "border-black/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={values[step.checkbox.name] === "yes"}
                    onChange={(e) => set(step.checkbox!.name, e.target.checked ? "yes" : "")}
                    className="mt-1 h-4 w-4 accent-black"
                  />
                  <span>{step.checkbox.label}</span>
                </label>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Hidden from people; catches bots. */}
      <input
        type="text"
        name={honeypot}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        value={values[honeypot] ?? ""}
        onChange={(e) => setValues((current) => ({ ...current, [honeypot]: e.target.value }))}
      />

      {error && (
        <p id={stepErrorId} className="mt-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      {/* Screen readers hear field errors too, not only the red outline. */}
      {!error && Object.values(fieldErrors).some(Boolean) && (
        <p className="sr-only" role="alert">
          {Object.values(fieldErrors).filter(Boolean).join(" ")}
        </p>
      )}

      {(!step.choices || isLast || values[step.choices.name]) && (
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={status === "sending"}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-black px-6 py-4 text-base font-medium text-white transition-colors hover:bg-black/85 disabled:opacity-50 sm:w-auto sm:min-w-[11rem]"
          >
            {status === "sending" ? "Sending..." : isLast ? submitLabel : "Next"}
            {status !== "sending" && !isLast && <ArrowRight className="h-4 w-4" />}
          </button>
          {step.optional && !isLast && (
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="text-sm text-black/70 underline underline-offset-2 hover:text-black"
            >
              Skip
            </button>
          )}
        </div>
      )}

      {footer && <div className="mt-6">{footer}</div>}
    </form>
  );
}
