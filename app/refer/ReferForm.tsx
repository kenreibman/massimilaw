"use client";

import { useEffect, useState } from "react";
import StepForm, { type Step, type Values } from "../components/StepForm";

const PHONE = "(646) 241-9800";
const SAVED_KEY = "massimi-referring-lawyer";
const LAWYER_FIELDS = ["lawyerName", "lawyerFirm", "lawyerEmail", "lawyerPhone"] as const;

const STEPS: Step[] = [
  {
    id: "client_name",
    question: "Who are you sending to Jessica?",
    fields: [{ name: "clientName", label: "Client's name", required: true, requiredMessage: "Please add your client's name." }],
  },
  {
    id: "client_contact",
    question: "How can she reach them?",
    hint: "A phone number is best. She calls within one business day.",
    fields: [
      { name: "clientPhone", label: "Client's phone", type: "tel" },
      { name: "clientEmail", label: "Client's email", type: "email" },
    ],
    validate: (v) =>
      v.clientPhone?.trim() || v.clientEmail?.trim()
        ? null
        : { message: "Please add a phone number or an email for your client.", fields: ["clientPhone", "clientEmail"] },
  },
  {
    id: "what_happened",
    question: "What happened?",
    hint: "A line or two is plenty.",
    optional: true,
    fields: [{ name: "note", label: "What happened", type: "textarea" }],
  },
  {
    id: "lawyer",
    question: "And you are?",
    fields: [
      { name: "lawyerName", label: "Your name", autoComplete: "name", required: true, requiredMessage: "Please add your name." },
      { name: "lawyerFirm", label: "Firm", autoComplete: "organization" },
    ],
  },
  {
    id: "lawyer_contact",
    question: "Where should Jessica confirm?",
    hint: "You'll get a confirmation now, and she'll let you know once they've connected.",
    fields: [
      {
        name: "lawyerEmail",
        label: "Your email",
        type: "email",
        autoComplete: "email",
        required: true,
        requiredMessage: "Please add your email.",
      },
      { name: "lawyerPhone", label: "Your phone", type: "tel", autoComplete: "tel" },
    ],
  },
  {
    id: "consent",
    question: "Last thing.",
    checkbox: { name: "consent", label: "My client knows Jessica will contact them." },
    validate: (v) => (v.consent === "yes" ? null : "Please confirm your client knows Jessica will reach out."),
  },
];

function loadSaved(): Values {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    return raw ? (JSON.parse(raw) as Values) : {};
  } catch {
    return {};
  }
}

export default function ReferForm() {
  // A returning lawyer's own details are remembered on their device only.
  const [saved, setSaved] = useState<Values>({});
  useEffect(() => setSaved(loadSaved()), []);

  return (
    <StepForm
      steps={STEPS}
      endpoint="/api/refer"
      eventPrefix="referral"
      submitLabel="Send to Jessica"
      honeypot="website"
      initialValues={saved}
      fallbackError={`Something went wrong. Please call Jessica at ${PHONE}.`}
      toPayload={(v) => ({ ...v, consent: v.consent === "yes" })}
      onSent={(v) => {
        try {
          const mine = Object.fromEntries(LAWYER_FIELDS.map((k) => [k, v[k] ?? ""]));
          window.localStorage.setItem(SAVED_KEY, JSON.stringify(mine));
          setSaved(mine);
        } catch {
          // Private browsing: nothing to remember, nothing breaks.
        }
      }}
      renderSent={(v, reset) => (
        <div className="text-center">
          <div className="font-serif text-3xl text-black">Thank you.</div>
          <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-black/75">
            Jessica will call {v.clientName?.trim().split(/\s+/)[0] || "your client"} within one business day. A
            confirmation is on its way to your email.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-6 text-sm text-black/70 underline underline-offset-2 hover:text-black"
          >
            Send another client
          </button>
        </div>
      )}
    />
  );
}
