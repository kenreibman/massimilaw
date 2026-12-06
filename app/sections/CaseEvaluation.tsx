"use client";

import { motion } from "framer-motion";
import { CheckCircle, Phone } from "lucide-react";
import { useMotionEnabled } from "../hooks/useMotionEnabled";
import InquiryForm from "../components/InquiryForm";

const benefits = [
  "Confidential, no-obligation consultation",
  "Understand your legal options",
  "Learn if you have a valid claim",
  "Get answers to your questions",
];

export default function CaseEvaluation() {
  const motionEnabled = useMotionEnabled();

  return (
    <section
      className="relative overflow-hidden bg-neutral-950 py-24 text-white"
      id="case-evaluation"
    >
      {/* Background texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: "24px 24px",
        }}
      />

      {/* Accent shape */}
      <div className="pointer-events-none absolute -bottom-32 -right-32 rounded-full bg-white/[0.03]" />
      <div className="pointer-events-none absolute -top-20 -left-20 h-40 w-40 rounded-full bg-white/[0.03]" />

      <div className="relative mx-auto max-w-6xl px-5">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2">
          {/* Left: Content */}
          <motion.div
            initial={motionEnabled ? { opacity: 0, x: -20 } : false}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-wider text-white/85">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              Free Case Evaluation
            </div>

            <h2 className="font-serif text-4xl leading-tight tracking-tight text-white md:text-5xl">
              Find out if you
              <br />
              have a case.
            </h2>

            <p className="mt-5 max-w-md text-base leading-relaxed text-white/80">
              Call or send us a message for a free, confidential consultation. We'll review your
              situation and explain your options—no pressure, no obligation.
            </p>

            {/* Benefits list */}
            <ul className="mt-8 space-y-3">
              {benefits.map((benefit, index) => (
                <motion.li
                  key={benefit}
                  initial={motionEnabled ? { opacity: 0, x: -10 } : false}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.1, duration: 0.4 }}
                  className="flex items-center gap-3 text-base text-white/85"
                >
                  <CheckCircle className="h-5 w-5 flex-shrink-0 text-white/60" />
                  <span>{benefit}</span>
                </motion.li>
              ))}
            </ul>

            {/* Trust signal */}
            <div className="mt-10 rounded-lg border border-white/15 bg-white/5 p-5">
              <div className="text-sm font-medium text-white">
                What happens when you call?
              </div>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                You'll speak directly with our team about your situation. We'll
                ask a few questions to understand your case and explain your
                legal options clearly.
              </p>
            </div>
          </motion.div>

          {/* Right: Call CTA */}
          <motion.div
            initial={motionEnabled ? { opacity: 0, x: 20 } : false}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Call CTA container */}
            <div className="rounded-xl bg-white p-6 text-center text-black shadow-2xl shadow-black/40 sm:p-10">
              <h3 className="font-serif text-3xl text-black">
                Call us today
              </h3>

              <p className="mx-auto mt-3 max-w-sm text-base text-black/70">
                Speak directly with our team for a free case evaluation. We're ready to help.
              </p>

              <a
                href="tel:+16462419800"
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg bg-black px-6 py-5 text-lg font-medium text-white transition-colors hover:bg-black/80"
              >
                <Phone className="h-6 w-6" />
                (646) 241-9800
              </a>

              <p className="mt-3 text-xs text-black/55">
                Available Monday–Friday, 9am–6pm EST
              </p>

              <div className="my-8 flex items-center gap-4 text-xs uppercase tracking-widest text-black/60">
                <span className="h-px flex-1 bg-black/15" />
                Or answer 5 quick questions
                <span className="h-px flex-1 bg-black/15" />
              </div>

              <div className="text-left">
                <InquiryForm placement="home_case_evaluation" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
