"use client";

import StepForm, { type Step } from "./StepForm";
import { usePathname } from "next/navigation";

// Answers are in the person's own words (first person), the way intake quizzes at large
// plaintiff firms ask them, and the follow-up depends on the first answer.
const WORK = "Something happened at work";
const POLICE = "Something happened with the police";
const TOPICS = [WORK, POLICE, "Something else"] as const;

const WORK_ISSUES = [
  "I was fired or pushed out",
  "I'm being harassed or treated differently",
  "I was punished for complaining or taking leave",
  "A pregnancy, disability or leave problem",
  "I wasn't paid what I'm owed",
  "Something else",
] as const;

const POLICE_ISSUES = [
  "I was arrested for something I didn't do",
  "The police used force on me",
  "My charges were dropped or dismissed",
  "Something else",
] as const;

const WHEN = ["It's still happening", "In the last 3 months", "3 to 12 months ago", "More than a year ago"] as const;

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
    question: "What's going on?",
    choices: { name: "topic", options: TOPICS },
    validate: (v) => (v.topic ? null : "Please pick one."),
  },
  {
    id: "work_issue",
    question: "Which is closest?",
    hint: "Pick the one that fits best. You can explain in a moment.",
    when: (v) => v.topic === WORK,
    choices: { name: "work_issue", options: WORK_ISSUES },
    validate: (v) => (v.work_issue ? null : "Please pick one."),
  },
  {
    id: "police_issue",
    question: "Which is closest?",
    hint: "Pick the one that fits best. You can explain in a moment.",
    when: (v) => v.topic === POLICE,
    choices: { name: "police_issue", options: POLICE_ISSUES },
    validate: (v) => (v.police_issue ? null : "Please pick one."),
  },
  {
    id: "when",
    question: "When did it happen?",
    hint: "Some claims have short deadlines, so this helps Jessica know how quickly to call.",
    choices: { name: "when", options: WHEN },
    validate: (v) => (v.when ? null : "Please pick one."),
  },
  {
    id: "what_happened",
    question: "In a few sentences, what happened?",
    hint: "No need for every detail. Jessica will go over it with you. What you share stays confidential.",
    fields: [
      {
        name: "message",
        label: "What happened",
        type: "textarea",
        required: true,
        requiredMessage: "Please add a sentence or two.",
      },
    ],
  },
  {
    id: "contact",
    question: "How can Jessica reach you?",
    hint: "Add a phone number or an email. A phone number is fastest.",
    fields: [
      { name: "name", label: "Your name", autoComplete: "name", required: true, requiredMessage: "Please add your name." },
      { name: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
      { name: "email", label: "Email", type: "email", autoComplete: "email" },
    ],
    validate: (v) =>
      v.phone?.trim() || v.email?.trim()
        ? null
        : { message: "Please add a phone number or an email so Jessica can reach you.", fields: ["phone", "email"] },
  },
  {
    id: "source",
    question: "How did you hear about us?",
    optional: true,
    choices: { name: "source", options: SOURCES },
  },
];

export default function InquiryForm({ placement }: { placement: string }) {
  const pathname = usePathname();
  return (
    <StepForm
      steps={STEPS}
      endpoint="/api/inquiry"
      eventPrefix="form"
      eventParams={{ placement }}
      submitLabel="Send for a free review"
      honeypot="company"
      fallbackError={`Something went wrong. Please call ${PHONE}.`}
      toPayload={(v) => ({
        name: v.name,
        phone: v.phone,
        email: v.email,
        message: v.message,
        source: v.source,
        topic: v.topic,
        // Only the follow-up that matches the topic (an earlier answer may linger after Back).
        issue: v.topic === WORK ? v.work_issue : v.topic === POLICE ? v.police_issue : "",
        when: v.when,
        submittedPath: pathname,
      })}
      submitParams={(v) => ({
        topic: v.topic || "Not answered",
        when: v.when || "Not answered",
        source: v.source || "Not answered",
      })}
      renderSent={(v) => (
        <div className="text-center">
          <div className="font-serif text-3xl text-black">Thank you{v.name ? `, ${v.name.trim().split(/\s+/)[0]}` : ""}.</div>
          <p className="mx-auto mt-3 max-w-sm text-base leading-relaxed text-black/75">
            Jessica has your message and will get back to you within 1 business day. If it&apos;s urgent, call{" "}
            <a href="tel:+16462419800" className="font-medium text-black underline underline-offset-2">
              {PHONE}
            </a>
            .
          </p>
        </div>
      )}
      footer={
        <p className="text-xs leading-relaxed text-black/60">
          Free and confidential. Sending this form does not create an attorney-client relationship.
        </p>
      }
    />
  );
}
