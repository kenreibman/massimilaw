"use client";

import StepForm, { type Step } from "./StepForm";

const TOPICS = ["A problem at work", "The police or an arrest", "Something else"] as const;

const SOURCES = [
  "A friend, family member or past client",
  "Another lawyer",
  "Google search",
  "Avvo or Justia",
  "Other",
] as const;

const PHONE = "(646) 241-9800";

const STEPS: Step[] = [
  {
    id: "topic",
    question: "What is this about?",
    choices: { name: "topic", options: TOPICS },
    validate: (v) => (v.topic ? null : "Please pick one."),
  },
  {
    id: "what_happened",
    question: "Briefly, what happened?",
    hint: "A few sentences is enough. Leave out anything confidential; we'll go over the details by phone.",
    fields: [{ name: "message", label: "What happened", type: "textarea" }],
    validate: (v) => (v.message?.trim() ? null : "Please add a sentence or two."),
  },
  {
    id: "name",
    question: "What's your name?",
    fields: [{ name: "name", label: "Your name", autoComplete: "name" }],
    validate: (v) => (v.name?.trim() ? null : "Please add your name."),
  },
  {
    id: "contact",
    question: "How can we reach you?",
    hint: "We reply within 1 business day. A phone number is fastest.",
    fields: [
      { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
      { name: "email", label: "Email", type: "email", autoComplete: "email" },
    ],
    validate: (v) => (v.phone?.trim() || v.email?.trim() ? null : "Please add a phone number or an email."),
  },
  {
    id: "source",
    question: "How did you hear about us?",
    optional: true,
    choices: { name: "source", options: SOURCES },
  },
];

export default function InquiryForm({ placement }: { placement: string }) {
  return (
    <StepForm
      steps={STEPS}
      endpoint="/api/inquiry"
      eventPrefix="form"
      eventParams={{ placement }}
      submitLabel="Send to Jessica"
      honeypot="company"
      fallbackError={`Something went wrong. Please call ${PHONE}.`}
      submitParams={(v) => ({ topic: v.topic || "Not answered", source: v.source || "Not answered" })}
      renderSent={(v) => (
        <div className="text-center">
          <div className="font-serif text-3xl text-black">Thank you{v.name ? `, ${v.name.trim().split(/\s+/)[0]}` : ""}.</div>
          <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-black/75">
            We have your message and will get back to you within 1 business day. If it&apos;s urgent, call{" "}
            <a href="tel:+16462419800" className="font-medium text-black underline underline-offset-2">
              {PHONE}
            </a>
            .
          </p>
        </div>
      )}
      footer={
        <p className="text-xs leading-relaxed text-black/60">
          Sending this form does not create an attorney-client relationship.
        </p>
      }
    />
  );
}
